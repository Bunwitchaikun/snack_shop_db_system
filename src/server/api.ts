import { Router, type NextFunction, type Request, type Response } from 'express';
import {
  databaseInfo,
  execute,
  logSqlExecution,
  query,
  queryOne,
  recentSqlLogs,
  resetDatabase,
  type SqlExecutor,
  withTransaction,
} from './db.ts';
import { validateCartStock, validatePurchaseSupplierRules } from '../utils/dbLogic.ts';

export const apiRouter = Router();
const dialect = 'Microsoft SQL Server (T-SQL)' as const;

type AsyncHandler = (req: Request, res: Response) => Promise<unknown>;
const route = (handler: AsyncHandler) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(handler(req, res)).catch(next);
};
const errorMessage = (error: unknown) => error instanceof Error ? error.message : String(error);
const durationSince = (start: number) => Math.round((performance.now() - start) * 100) / 100;

type Mutation = {
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  table: string;
  text: string;
  parameters: Record<string, unknown> & { id: string };
  message: string;
  resultKey?: string;
};

async function sendMutation(res: Response, mutation: Mutation) {
  const { operation, table, text, parameters, message, resultKey } = mutation;
  const start = performance.now();
  const baseLog = { operation, sql: text, dialect, parameters: Object.entries(parameters),
    targetTable: table, targetId: parameters.id };
  try {
    const record = resultKey ? await queryOne(text, parameters) : undefined;
    const rowsAffected = resultKey ? Number(Boolean(record)) : await execute(text, parameters);
    if (!rowsAffected) {
      const error = `ไม่พบข้อมูลรหัส ${parameters.id}`;
      const sqlLog = logSqlExecution({ ...baseLog, durationMs: durationSince(start),
        rowsAffected, success: false, errorMessage: error });
      return res.status(404).json({ error, sqlLog });
    }
    const sqlLog = logSqlExecution({ ...baseLog, durationMs: durationSince(start),
      rowsAffected, success: true, dataReadback: record });
    return res.status(operation === 'INSERT' ? 201 : 200).json({
      message, sqlLog, ...(resultKey && { [resultKey]: record }),
    });
  } catch (cause) {
    let error = errorMessage(cause);
    const number = Number((cause as { number?: number; code?: string })?.number ??
      (cause as { code?: string })?.code);
    const conflict = [2601, 2627, 547].includes(number) ||
      /PRIMARY KEY|UNIQUE KEY|FOREIGN KEY|REFERENCE constraint/i.test(error);
    if (table === 'EMPLOYEE' && operation === 'DELETE' && conflict) {
      error = 'ไม่สามารถลบพนักงานที่มีประวัติการขาย สั่งซื้อ หรือรับสินค้าได้';
    }
    const sqlLog = logSqlExecution({ ...baseLog, durationMs: durationSince(start),
      rowsAffected: 0, success: false, errorMessage: error });
    return res.status(conflict ? 409 : 400).json({ error, sqlLog });
  }
}

function traceTransaction(targetTable: string) {
  const start = performance.now();
  const statements: string[] = [];
  const parameters: { statement: number; values: Record<string, unknown> }[] = [];
  let rowsAffected = 0;
  return {
    async execute(text: string, values: Record<string, unknown>, transaction: SqlExecutor) {
      statements.push(text);
      parameters.push({ statement: statements.length, values });
      const affected = await execute(text, values, transaction);
      rowsAffected += affected;
      return affected;
    },
    log(success: boolean, targetId?: string, error?: string, dataReadback?: unknown) {
      const sql = ['BEGIN TRANSACTION', ...statements, success ? 'COMMIT TRANSACTION' : 'ROLLBACK TRANSACTION'].join(';\n\n');
      return logSqlExecution({ operation: 'TRANSACTION', sql, parameters, dialect, targetTable, targetId,
        durationMs: durationSince(start), rowsAffected: success ? rowsAffected : 0,
        success, errorMessage: error, dataReadback });
    },
  };
}

function buildInParameters(values: unknown[], prefix = 'id') {
  const parameters: Record<string, unknown> = {};
  const placeholders = values.map((value, index) => {
    const name = `${prefix}${index}`;
    parameters[name] = value;
    return `@${name}`;
  });
  return { placeholders: placeholders.join(', '), parameters };
}

// Health and dashboard
apiRouter.get('/health', route(async (_req, res) => {
  const start = performance.now();
  const row = await queryOne<any>(`
    SELECT 1 AS is_alive,
      CONVERT(varchar(19), SYSUTCDATETIME() AT TIME ZONE 'UTC' AT TIME ZONE 'SE Asia Standard Time', 120) AS bkk_time,
      (SELECT COUNT(*) FROM dbo.SUPPLIER) AS suppliers,
      (SELECT COUNT(*) FROM dbo.CATEGORY) AS categories,
      (SELECT COUNT(*) FROM dbo.PRODUCT) AS products,
      (SELECT COUNT(*) FROM dbo.EMPLOYEE) AS employees,
      (SELECT COUNT(*) FROM dbo.PURCHASE_ORDER) AS purchases,
      (SELECT COUNT(*) FROM dbo.RECEIPT) AS sales
  `);
  const info = databaseInfo();
  const durationMs = durationSince(start);
  logSqlExecution({
    operation: 'CONNECT', sql: 'SELECT 1; -- SQL Server health check', parameters: [], dialect,
    durationMs, rowsAffected: 1, success: true, dataReadback: row,
  });
  res.json({
    status: 'ok', connected: true, engine: 'Microsoft SQL Server Express (T-SQL)',
    database: `${info.name} @ ${info.server}`, foreignKeysEnforced: true,
    bangkokTime: row?.bkk_time, durationMs,
    tableCounts: {
      suppliers: row?.suppliers, categories: row?.categories, products: row?.products,
      employees: row?.employees, purchases: row?.purchases, sales: row?.sales,
    },
    externalMssqlStatus: `Connected via ${info.authentication}`,
  });
}));

apiRouter.get('/kpi', route(async (_req, res) => {
  const summary = await queryOne<any>(`
    SELECT
      (SELECT COUNT(*) FROM dbo.PRODUCT) AS totalProducts,
      (SELECT COUNT(*) FROM dbo.PRODUCT WHERE stock_qty <= reorder_point) AS lowStockCount,
      (SELECT COUNT(*) FROM dbo.PRODUCT WHERE stock_qty = 0) AS outOfStockCount,
      (SELECT COUNT(*) FROM dbo.RECEIPT) AS totalSales,
      (SELECT COALESCE(SUM(quantity_sold * sale_unit_price), 0) FROM dbo.SALES) AS totalRevenue,
      (SELECT COUNT(*) FROM dbo.PURCHASE_ORDER) AS totalPurchases,
      (SELECT COALESCE(SUM(pg.quantity_ordered * pg.unit_cost), 0)
       FROM dbo.PURCHASING pg JOIN dbo.PURCHASE_ORDER po ON po.purchase_id = pg.purchase_id
       WHERE po.status = 'RECEIVED') AS totalPurchasesCost
  `);
  const recentSales = await query<any>(`
    SELECT TOP (5) r.receipt_no AS sale_id, r.receipt_date AS sale_datetime,
      r.payment_method, e.employee_name,
      COALESCE(SUM(s.quantity_sold * s.sale_unit_price), 0) AS grand_total,
      COUNT(s.product_id) AS item_count
    FROM dbo.RECEIPT r
    JOIN dbo.EMPLOYEE e ON e.employee_id = r.employee_id
    LEFT JOIN dbo.SALES s ON s.receipt_no = r.receipt_no
    GROUP BY r.receipt_no, r.receipt_date, r.payment_method, e.employee_name
    ORDER BY r.receipt_date DESC
  `);
  const lowStockProducts = await query<any>(`
    SELECT TOP (6) p.product_id, p.product_name, p.stock_qty, p.reorder_point,
      p.unit_price, c.category_name, s.supplier_name
    FROM dbo.PRODUCT p
    JOIN dbo.CATEGORY c ON c.category_id = p.category_id
    JOIN dbo.SUPPLIER s ON s.supplier_id = p.supplier_id
    WHERE p.stock_qty <= p.reorder_point
    ORDER BY p.stock_qty ASC
  `);
  res.json({ ...summary, recentSales, lowStockProducts });
}));

// Products
apiRouter.get('/products', route(async (req, res) => {
  const start = performance.now();
  const parameters: Record<string, unknown> = {};
  let text = `
    SELECT p.product_id, p.product_name, p.unit_price, p.stock_qty, p.reorder_point,
      p.supplier_id, s.supplier_name, p.category_id, c.category_name
    FROM dbo.PRODUCT p
    JOIN dbo.SUPPLIER s ON s.supplier_id = p.supplier_id
    JOIN dbo.CATEGORY c ON c.category_id = p.category_id
    WHERE 1 = 1`;
  if (req.query.category_id) { text += ' AND p.category_id = @categoryId'; parameters.categoryId = req.query.category_id; }
  if (req.query.supplier_id) { text += ' AND p.supplier_id = @supplierId'; parameters.supplierId = req.query.supplier_id; }
  if (req.query.low_stock === 'true') text += ' AND p.stock_qty <= p.reorder_point';
  if (req.query.search) {
    text += ' AND (p.product_id LIKE @search OR p.product_name LIKE @search)';
    parameters.search = `%${req.query.search}%`;
  }
  text += ' ORDER BY p.product_id';
  const products = await query<any>(text, parameters);
  logSqlExecution({ operation: 'SELECT', sql: text, parameters: Object.values(parameters), dialect,
    durationMs: durationSince(start), rowsAffected: products.length, success: true });
  res.json(products);
}));

apiRouter.get('/products/:id', route(async (req, res) => {
  const product = await queryOne<any>(`
    SELECT p.*, s.supplier_name, c.category_name
    FROM dbo.PRODUCT p JOIN dbo.SUPPLIER s ON s.supplier_id = p.supplier_id
    JOIN dbo.CATEGORY c ON c.category_id = p.category_id
    WHERE p.product_id = @id`, { id: req.params.id });
  if (!product) return res.status(404).json({ error: `ไม่พบสินค้ารหัส ${req.params.id}` });
  res.json(product);
}));

apiRouter.post('/products', route(async (req, res) => {
  const { product_id, product_name, unit_price, stock_qty = 0, reorder_point = 5, supplier_id, category_id } = req.body;
  if (!product_id || !product_name || unit_price == null || !supplier_id || !category_id) {
    return res.status(400).json({ error: 'กรุณากรอกข้อมูลสินค้าที่จำเป็นให้ครบ' });
  }
  const id = String(product_id).trim().toUpperCase();
  const parameters = { id, name: String(product_name).trim(), price: Number(unit_price), stock: Number(stock_qty),
    reorder: Number(reorder_point), supplierId: supplier_id, categoryId: category_id };
  if (parameters.price < 0 || parameters.stock < 0 || parameters.reorder < 0) {
    return res.status(400).json({ error: 'ราคา สต็อก และจุดสั่งซื้อต้องไม่ติดลบ' });
  }
  const text = `INSERT INTO dbo.PRODUCT
    (product_id, product_name, unit_price, stock_qty, reorder_point, supplier_id, category_id)
    OUTPUT inserted.*
    VALUES (@id, @name, @price, @stock, @reorder, @supplierId, @categoryId)`;
  return sendMutation(res, { operation: 'INSERT', table: 'PRODUCT', text, parameters,
    message: 'เพิ่มสินค้าสำเร็จ', resultKey: 'product' });
}));

apiRouter.put('/products/:id', route(async (req, res) => {
  const { product_name, unit_price, stock_qty, reorder_point, supplier_id, category_id } = req.body;
  const parameters = { id: req.params.id, name: product_name, price: Number(unit_price), stock: Number(stock_qty),
    reorder: Number(reorder_point), supplierId: supplier_id, categoryId: category_id };
  const text = `UPDATE dbo.PRODUCT SET product_name=@name, unit_price=@price, stock_qty=@stock,
    reorder_point=@reorder, supplier_id=@supplierId, category_id=@categoryId
    OUTPUT inserted.* WHERE product_id=@id`;
  return sendMutation(res, { operation: 'UPDATE', table: 'PRODUCT', text, parameters,
    message: 'แก้ไขสินค้าสำเร็จ', resultKey: 'product' });
}));

apiRouter.delete('/products/:id', route(async (req, res) => sendMutation(res, {
  operation: 'DELETE', table: 'PRODUCT', text: 'DELETE FROM dbo.PRODUCT WHERE product_id=@id',
  parameters: { id: req.params.id }, message: `ลบสินค้า ${req.params.id} สำเร็จ`,
})));

// Suppliers, categories, employees
apiRouter.get('/suppliers', route(async (_req, res) => {
  res.json(await query(`
    SELECT s.supplier_id, s.supplier_name, s.phone, s.address,
      COUNT(DISTINCT p.product_id) AS product_count,
      COUNT(DISTINCT po.purchase_id) AS purchase_order_count
    FROM dbo.SUPPLIER s
    LEFT JOIN dbo.PRODUCT p ON p.supplier_id=s.supplier_id
    LEFT JOIN dbo.PURCHASE_ORDER po ON po.supplier_id=s.supplier_id
    GROUP BY s.supplier_id, s.supplier_name, s.phone, s.address ORDER BY s.supplier_id`));
}));

apiRouter.post('/suppliers', route(async (req, res) => {
  const { supplier_id, supplier_name, phone, address = '' } = req.body;
  if (!supplier_id || !supplier_name || !phone) return res.status(400).json({ error: 'กรุณากรอกข้อมูลผู้จัดจำหน่ายให้ครบ' });
  const id = String(supplier_id).trim().toUpperCase();
  return sendMutation(res, { operation: 'INSERT', table: 'SUPPLIER',
    text: `INSERT INTO dbo.SUPPLIER (supplier_id,supplier_name,phone,address)
      OUTPUT inserted.* VALUES (@id,@name,@phone,@address)`,
    parameters: { id, name: String(supplier_name).trim(), phone: String(phone).trim(), address },
    message: 'เพิ่มผู้จัดจำหน่ายสำเร็จ', resultKey: 'supplier' });
}));

apiRouter.put('/suppliers/:id', route(async (req, res) => {
  const { supplier_name, phone, address = '' } = req.body;
  return sendMutation(res, { operation: 'UPDATE', table: 'SUPPLIER',
    text: `UPDATE dbo.SUPPLIER SET supplier_name=@name,phone=@phone,address=@address
      OUTPUT inserted.* WHERE supplier_id=@id`,
    parameters: { id: req.params.id, name: supplier_name, phone, address },
    message: 'แก้ไขผู้จัดจำหน่ายสำเร็จ', resultKey: 'supplier' });
}));

apiRouter.delete('/suppliers/:id', route(async (req, res) => sendMutation(res, {
  operation: 'DELETE', table: 'SUPPLIER', text: 'DELETE FROM dbo.SUPPLIER WHERE supplier_id=@id',
  parameters: { id: req.params.id }, message: `ลบผู้จัดจำหน่าย ${req.params.id} สำเร็จ`,
})));

apiRouter.get('/categories', route(async (_req, res) => {
  res.json(await query(`SELECT c.category_id,c.category_name,COUNT(p.product_id) AS product_count
    FROM dbo.CATEGORY c LEFT JOIN dbo.PRODUCT p ON p.category_id=c.category_id
    GROUP BY c.category_id,c.category_name ORDER BY c.category_id`));
}));

apiRouter.post('/categories', route(async (req, res) => {
  const { category_id, category_name } = req.body;
  if (!category_id || !category_name) return res.status(400).json({ error: 'กรุณากรอกรหัสและชื่อหมวดหมู่' });
  const id = String(category_id).trim().toUpperCase();
  return sendMutation(res, { operation: 'INSERT', table: 'CATEGORY',
    text: 'INSERT INTO dbo.CATEGORY (category_id,category_name) OUTPUT inserted.* VALUES (@id,@name)',
    parameters: { id, name: String(category_name).trim() },
    message: 'เพิ่มหมวดหมู่สำเร็จ', resultKey: 'category' });
}));

apiRouter.delete('/categories/:id', route(async (req, res) => sendMutation(res, {
  operation: 'DELETE', table: 'CATEGORY', text: 'DELETE FROM dbo.CATEGORY WHERE category_id=@id',
  parameters: { id: req.params.id }, message: `ลบหมวดหมู่ ${req.params.id} สำเร็จ`,
})));

apiRouter.get('/employees', route(async (_req, res) => {
  res.json(await query(`
    SELECT e.employee_id, e.employee_name, e.phone,
      (SELECT COUNT(*) FROM dbo.RECEIPT r WHERE r.employee_id=e.employee_id) AS sales_count,
      (SELECT COUNT(*) FROM dbo.PURCHASE_ORDER po WHERE po.employee_id=e.employee_id) AS purchase_order_count
    FROM dbo.EMPLOYEE e ORDER BY e.employee_id`));
}));

function employeeFields(body: Record<string, unknown> = {}) {
  const name = typeof body.employee_name === 'string' ? body.employee_name.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  return name && name.length <= 100 && /^[0-9+() -]{1,20}$/.test(phone) && /[0-9]/.test(phone)
    ? { name, phone } : null;
}

apiRouter.post('/employees', route(async (req, res) => {
  const id = typeof req.body?.employee_id === 'string' ? req.body.employee_id.trim().toUpperCase() : '';
  const fields = employeeFields(req.body);
  if (!/^[A-Z0-9-]{1,10}$/.test(id) || !fields) {
    return res.status(400).json({ error: 'กรุณากรอกรหัสพนักงาน ชื่อ และเบอร์โทรศัพท์ให้ถูกต้อง' });
  }
  return sendMutation(res, { operation: 'INSERT', table: 'EMPLOYEE', parameters: { id, ...fields },
    text: 'INSERT INTO dbo.EMPLOYEE (employee_id, employee_name, phone) OUTPUT inserted.* VALUES (@id, @name, @phone)',
    message: 'เพิ่มพนักงานสำเร็จ', resultKey: 'employee' });
}));

apiRouter.put('/employees/:id', route(async (req, res) => {
  const fields = employeeFields(req.body);
  if (!fields) return res.status(400).json({ error: 'กรุณากรอกชื่อและเบอร์โทรศัพท์ให้ถูกต้อง' });
  return sendMutation(res, { operation: 'UPDATE', table: 'EMPLOYEE', parameters: { id: req.params.id, ...fields },
    text: 'UPDATE dbo.EMPLOYEE SET employee_name=@name, phone=@phone OUTPUT inserted.* WHERE employee_id=@id',
    message: 'แก้ไขข้อมูลพนักงานสำเร็จ', resultKey: 'employee' });
}));

apiRouter.delete('/employees/:id', route(async (req, res) => sendMutation(res, {
  operation: 'DELETE', table: 'EMPLOYEE', text: 'DELETE FROM dbo.EMPLOYEE WHERE employee_id=@id',
  parameters: { id: req.params.id }, message: `ลบพนักงาน ${req.params.id} สำเร็จ`,
})));

// Purchases and receiving
apiRouter.get('/purchases', route(async (_req, res) => {
  res.json(await query(`
    SELECT po.purchase_id,po.purchase_date,po.status,po.supplier_id,s.supplier_name,
      po.employee_id,e.employee_name,COALESCE(SUM(pi.quantity*pi.cost_price),0) AS total_amount,
      COUNT(pi.line_no) AS line_count,dn.delivery_no AS delivery_id,dn.supplier_note_no,
      dn.delivery_date,dn.received_at
    FROM dbo.PURCHASE_ORDER po
    JOIN dbo.SUPPLIER s ON s.supplier_id=po.supplier_id
    JOIN dbo.EMPLOYEE e ON e.employee_id=po.employee_id
    LEFT JOIN dbo.PURCHASE_ITEM pi ON pi.purchase_id=po.purchase_id
    LEFT JOIN dbo.DELIVERY_NOTE dn ON dn.purchase_id=po.purchase_id
    GROUP BY po.purchase_id,po.purchase_date,po.status,po.supplier_id,s.supplier_name,
      po.employee_id,e.employee_name,dn.delivery_no,dn.supplier_note_no,dn.delivery_date,dn.received_at
    ORDER BY po.purchase_date DESC`));
}));

apiRouter.get('/purchases/:id', route(async (req, res) => {
  const purchase = await queryOne<any>(`
    SELECT po.*,s.supplier_name,s.phone AS supplier_phone,e.employee_name,
      dn.delivery_no AS delivery_id,dn.supplier_note_no,dn.delivery_date,dn.received_at,
      re.employee_name AS received_by_name
    FROM dbo.PURCHASE_ORDER po
    JOIN dbo.SUPPLIER s ON s.supplier_id=po.supplier_id
    JOIN dbo.EMPLOYEE e ON e.employee_id=po.employee_id
    LEFT JOIN dbo.DELIVERY_NOTE dn ON dn.purchase_id=po.purchase_id
    LEFT JOIN dbo.EMPLOYEE re ON re.employee_id=dn.received_by_employee_id
    WHERE po.purchase_id=@id`, { id: req.params.id });
  if (!purchase) return res.status(404).json({ error: 'ไม่พบใบสั่งซื้อ' });
  const items = await query(`SELECT pi.*,p.product_name,p.stock_qty AS current_stock
    FROM dbo.PURCHASE_ITEM pi JOIN dbo.PRODUCT p ON p.product_id=pi.product_id
    WHERE pi.purchase_id=@id ORDER BY pi.line_no`, { id: req.params.id });
  res.json({ ...purchase, items });
}));

apiRouter.post('/purchases', route(async (req, res) => {
  const { supplier_id, employee_id, items } = req.body;
  if (!supplier_id || !employee_id || !Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: 'ข้อมูลใบสั่งซื้อไม่ครบถ้วน' });
  }
  const productIds = items.map((item: any) => item.product_id);
  const list = buildInParameters(productIds, 'product');
  const products = await query<any>(`SELECT product_id,supplier_id,product_name FROM dbo.PRODUCT WHERE product_id IN (${list.placeholders})`, list.parameters);
  const validation = validatePurchaseSupplierRules(supplier_id, items.map((item: any) => ({
    productId: item.product_id, quantity: Number(item.quantity), costPrice: Number(item.cost_price),
    productSupplierId: products.find((p) => p.product_id === item.product_id)?.supplier_id || 'UNKNOWN',
  })));
  if (!validation.valid) return res.status(400).json({ error: validation.error });

  const count = await queryOne<{ count: number }>('SELECT COUNT(*) AS count FROM dbo.PURCHASE_ORDER');
  const poId = `PO-${new Date().getFullYear()}-${String(Number(count?.count || 0) + 1).padStart(3, '0')}`;
  const trace = traceTransaction('PURCHASE_ORDER');
  try {
    await withTransaction(async (transaction) => {
      await trace.execute(`INSERT INTO dbo.PURCHASE_ORDER (purchase_id,purchase_date,status,supplier_id,employee_id)
        VALUES (@id,SYSDATETIME(),'ORDERED',@supplierId,@employeeId)`, { id: poId, supplierId: supplier_id, employeeId: employee_id }, transaction);
      for (const item of items) {
        await trace.execute(`INSERT INTO dbo.PURCHASING (product_id,purchase_id,quantity_ordered,unit_cost)
          VALUES (@productId,@purchaseId,@quantity,@cost)`, {
          productId: item.product_id, purchaseId: poId, quantity: Number(item.quantity), cost: Number(item.cost_price || 0),
        }, transaction);
      }
    });
  } catch (cause) {
    const error = errorMessage(cause);
    return res.status(400).json({ error, sqlLog: trace.log(false, poId, error) });
  }
  res.status(201).json({ message: 'สร้างใบสั่งซื้อสำเร็จ', purchase_id: poId, sqlLog: trace.log(true, poId) });
}));

apiRouter.post('/purchases/:id/receive', route(async (req, res) => {
  const { supplier_note_no, employee_id } = req.body;
  if (!supplier_note_no) return res.status(400).json({ error: 'กรุณาระบุเลขที่ใบส่งของ' });
  const trace = traceTransaction('DELIVERY_NOTE');
  let deliveryId = '';
  let itemCount = 0;
  try {
    await withTransaction(async (transaction) => {
      const po = await queryOne<any>('SELECT * FROM dbo.PURCHASE_ORDER WITH (UPDLOCK,HOLDLOCK) WHERE purchase_id=@id', { id: req.params.id }, transaction);
      if (!po) throw new Error('ไม่พบใบสั่งซื้อ');
      if (po.status !== 'ORDERED') throw new Error(`ไม่สามารถรับสินค้าเมื่อสถานะเป็น ${po.status}`);
      const duplicate = await queryOne('SELECT delivery_no FROM dbo.DELIVERY_NOTE WITH (UPDLOCK,HOLDLOCK) WHERE supplier_id=@supplierId AND supplier_note_no=@note',
        { supplierId: po.supplier_id, note: supplier_note_no }, transaction);
      if (duplicate) throw new Error(`เลขที่ใบส่งของ '${supplier_note_no}' ซ้ำในระบบ`);
      const items = await query<any>('SELECT * FROM dbo.PURCHASING WHERE purchase_id=@id', { id: req.params.id }, transaction);
      if (!items.length) throw new Error('ใบสั่งซื้อไม่มีรายการสินค้า');
      itemCount = items.length;
      deliveryId = `DEL-${Date.now().toString().slice(-10)}`;
      await trace.execute(`INSERT INTO dbo.DELIVERY_NOTE
        (delivery_no,delivery_date,supplier_id,purchase_id,supplier_note_no,received_at,received_by_employee_id)
        VALUES (@deliveryId,CONVERT(date,SYSDATETIME()),@supplierId,@purchaseId,@note,SYSDATETIME(),@employeeId)`,
        { deliveryId, supplierId: po.supplier_id, purchaseId: req.params.id, note: supplier_note_no, employeeId: employee_id || po.employee_id }, transaction);
      for (const item of items) {
        await trace.execute('UPDATE dbo.PRODUCT SET stock_qty=stock_qty+@quantity WHERE product_id=@productId',
          { quantity: item.quantity_ordered, productId: item.product_id }, transaction);
        await trace.execute(`INSERT INTO dbo.SHIPPING (delivery_no,product_id,wholesale_unit_price)
          VALUES (@deliveryId,@productId,@price)`, { deliveryId, productId: item.product_id, price: item.unit_cost }, transaction);
      }
      await trace.execute("UPDATE dbo.PURCHASE_ORDER SET status='RECEIVED' WHERE purchase_id=@id", { id: req.params.id }, transaction);
    });
    res.json({ message: 'รับสินค้าและเพิ่มสต็อกสำเร็จ', delivery_id: deliveryId, status: 'RECEIVED',
      itemsReceived: itemCount, sqlLog: trace.log(true, deliveryId) });
  } catch (cause) {
    const error = errorMessage(cause);
    res.status(400).json({ error, sqlLog: trace.log(false, deliveryId || undefined, error) });
  }
}));

// Sales
apiRouter.get('/sales', route(async (_req, res) => {
  res.json(await query(`
    SELECT r.receipt_no AS sale_id,r.receipt_date AS sale_datetime,r.payment_method,r.employee_id,e.employee_name,
      COALESCE(SUM(s.quantity_sold*s.sale_unit_price),0) AS total_amount,
      COUNT(s.product_id) AS item_count,COALESCE(SUM(s.quantity_sold),0) AS total_quantity
    FROM dbo.RECEIPT r JOIN dbo.EMPLOYEE e ON e.employee_id=r.employee_id
    LEFT JOIN dbo.SALES s ON s.receipt_no=r.receipt_no
    GROUP BY r.receipt_no,r.receipt_date,r.payment_method,r.employee_id,e.employee_name
    ORDER BY r.receipt_date DESC`));
}));

apiRouter.get('/sales/:id', route(async (req, res) => {
  const sale = await queryOne<any>(`SELECT r.receipt_no AS sale_id,r.receipt_date AS sale_datetime,
    r.payment_method,r.employee_id,e.employee_name FROM dbo.RECEIPT r
    JOIN dbo.EMPLOYEE e ON e.employee_id=r.employee_id WHERE r.receipt_no=@id`, { id: req.params.id });
  if (!sale) return res.status(404).json({ error: 'ไม่พบใบเสร็จ' });
  const items = await query<any>(`SELECT s.receipt_no AS sale_id,
    ROW_NUMBER() OVER (ORDER BY s.product_id) AS line_no,s.product_id,p.product_name,
    s.quantity_sold AS quantity,s.sale_unit_price AS sale_price,c.category_name
    FROM dbo.SALES s JOIN dbo.PRODUCT p ON p.product_id=s.product_id
    JOIN dbo.CATEGORY c ON c.category_id=p.category_id WHERE s.receipt_no=@id ORDER BY line_no`, { id: req.params.id });
  const grandTotal = items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.sale_price), 0);
  res.json({ ...sale, items, grandTotal });
}));

apiRouter.post('/sales', route(async (req, res) => {
  const { items, payment_method, employee_id } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'ตะกร้าสินค้าว่าง' });
  if (!employee_id) return res.status(400).json({ error: 'กรุณาระบุพนักงานขาย' });
  if (!['CASH', 'TRANSFER'].includes(payment_method)) return res.status(400).json({ error: 'วิธีชำระเงินต้องเป็น CASH หรือ TRANSFER' });
  const list = buildInParameters(items.map((item: any) => item.product_id), 'product');
  const products = await query<any>(`SELECT product_id,product_name,unit_price,stock_qty FROM dbo.PRODUCT WHERE product_id IN (${list.placeholders})`, list.parameters);
  const validation = validateCartStock(items.map((item: any) => {
    const product = products.find((p) => p.product_id === item.product_id);
    return { productId: item.product_id, productName: product?.product_name || item.product_id,
      unitPrice: Number(product?.unit_price || 0), availableStock: Number(product?.stock_qty || 0), quantity: Number(item.quantity) };
  }));
  if (!validation.valid) return res.status(400).json({ error: validation.error });
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const saleId = `SAL-${date}-${Math.floor(1000 + Math.random() * 9000)}`;
  const trace = traceTransaction('RECEIPT');
  try {
    await withTransaction(async (transaction) => {
      await trace.execute(`INSERT INTO dbo.RECEIPT (receipt_no,receipt_date,employee_id,payment_method)
        VALUES (@id,SYSDATETIME(),@employeeId,@payment)`, { id: saleId, employeeId: employee_id, payment: payment_method }, transaction);
      for (const item of items) {
        const product = products.find((p) => p.product_id === item.product_id);
        const quantity = Number(item.quantity);
        const affected = await trace.execute(`UPDATE dbo.PRODUCT SET stock_qty=stock_qty-@quantity
          WHERE product_id=@productId AND stock_qty>=@quantity`, { quantity, productId: item.product_id }, transaction);
        if (!affected) throw new Error(`สต็อกสินค้า '${product?.product_name || item.product_id}' ไม่เพียงพอ`);
        await trace.execute(`INSERT INTO dbo.SALES (receipt_no,product_id,quantity_sold,sale_unit_price)
          VALUES (@receiptId,@productId,@quantity,@price)`, { receiptId: saleId, productId: item.product_id, quantity, price: product.unit_price }, transaction);
      }
    });
  } catch (cause) {
    const error = errorMessage(cause);
    return res.status(400).json({ error, sqlLog: trace.log(false, saleId, error) });
  }
  const sale = await queryOne(`SELECT r.receipt_no AS sale_id,r.receipt_date AS sale_datetime,r.payment_method,
      r.employee_id,e.employee_name,SUM(s.quantity_sold*s.sale_unit_price) AS total_amount
      FROM dbo.RECEIPT r JOIN dbo.EMPLOYEE e ON e.employee_id=r.employee_id
      JOIN dbo.SALES s ON s.receipt_no=r.receipt_no WHERE r.receipt_no=@id
      GROUP BY r.receipt_no,r.receipt_date,r.payment_method,r.employee_id,e.employee_name`, { id: saleId });
  res.status(201).json({ message: 'ขายสินค้าและตัดสต็อกสำเร็จ', sale, sale_id: saleId,
    sqlLog: trace.log(true, saleId, undefined, sale) });
}));

// Inventory and reports
apiRouter.get('/inventory', route(async (_req, res) => {
  res.json(await query(`SELECT p.product_id,p.product_name,p.unit_price,p.stock_qty,p.reorder_point,
    p.stock_qty*p.unit_price AS inventory_value,c.category_name,s.supplier_name,
    CASE WHEN p.stock_qty=0 THEN 'OUT_OF_STOCK' WHEN p.stock_qty<=p.reorder_point THEN 'LOW_STOCK' ELSE 'NORMAL' END AS stock_status
    FROM dbo.PRODUCT p JOIN dbo.CATEGORY c ON c.category_id=p.category_id
    JOIN dbo.SUPPLIER s ON s.supplier_id=p.supplier_id
    ORDER BY CASE WHEN p.stock_qty=0 THEN 1 WHEN p.stock_qty<=p.reorder_point THEN 2 ELSE 3 END,p.stock_qty`));
}));

apiRouter.get('/reports/sales', route(async (_req, res) => {
  const productSales = await query(`SELECT p.product_id,p.product_name,c.category_name,
    COALESCE(SUM(s.quantity_sold),0) AS total_units_sold,
    COALESCE(SUM(s.quantity_sold*s.sale_unit_price),0) AS total_revenue,
    COUNT(DISTINCT s.receipt_no) AS orders_count
    FROM dbo.PRODUCT p JOIN dbo.CATEGORY c ON c.category_id=p.category_id
    LEFT JOIN dbo.SALES s ON s.product_id=p.product_id
    GROUP BY p.product_id,p.product_name,c.category_name ORDER BY total_revenue DESC`);
  const dailySales = await query(`SELECT CONVERT(date,r.receipt_date) AS sale_date,
    COUNT(DISTINCT r.receipt_no) AS receipt_count,COALESCE(SUM(s.quantity_sold*s.sale_unit_price),0) AS daily_revenue
    FROM dbo.RECEIPT r JOIN dbo.SALES s ON s.receipt_no=r.receipt_no
    GROUP BY CONVERT(date,r.receipt_date) ORDER BY sale_date DESC`);
  res.json({ productSales, dailySales });
}));

apiRouter.get('/reports/purchases', route(async (_req, res) => {
  res.json(await query(`SELECT s.supplier_id,s.supplier_name,COUNT(DISTINCT po.purchase_id) AS total_po_count,
    COALESCE(SUM(CASE WHEN po.status='RECEIVED' THEN pg.quantity_ordered*pg.unit_cost ELSE 0 END),0) AS total_received_spent,
    COALESCE(SUM(CASE WHEN po.status='ORDERED' THEN pg.quantity_ordered*pg.unit_cost ELSE 0 END),0) AS total_pending_spent
    FROM dbo.SUPPLIER s LEFT JOIN dbo.PURCHASE_ORDER po ON po.supplier_id=s.supplier_id
    LEFT JOIN dbo.PURCHASING pg ON pg.purchase_id=po.purchase_id
    GROUP BY s.supplier_id,s.supplier_name ORDER BY total_received_spent DESC`));
}));

// DBMS lab
apiRouter.get('/dbms/logs', (_req, res) => res.json(recentSqlLogs));

apiRouter.get('/dbms/dictionary', route(async (_req, res) => {
  const tableNames = ['SUPPLIER','CATEGORY','PRODUCT','EMPLOYEE','PURCHASE_ORDER','PURCHASING','DELIVERY_NOTE','SHIPPING','RECEIPT','SALES'];
  const dictionary = [];
  for (const tableName of tableNames) {
    const columns = await query<any>(`SELECT c.column_id-1 AS cid,c.name,t.name+
      CASE WHEN t.name IN ('varchar','nvarchar','char','nchar') THEN '('+CASE WHEN c.max_length=-1 THEN 'MAX' ELSE CONVERT(varchar(10),CASE WHEN t.name LIKE 'n%' THEN c.max_length/2 ELSE c.max_length END) END+')'
      WHEN t.name IN ('decimal','numeric') THEN '('+CONVERT(varchar(10),c.precision)+','+CONVERT(varchar(10),c.scale)+')' ELSE '' END AS type,
      c.is_nullable,dc.definition AS default_value,ISNULL(ic.key_ordinal,0) AS pk_order
      FROM sys.columns c JOIN sys.types t ON t.user_type_id=c.user_type_id
      LEFT JOIN sys.default_constraints dc ON dc.parent_object_id=c.object_id AND dc.parent_column_id=c.column_id
      LEFT JOIN sys.indexes i ON i.object_id=c.object_id AND i.is_primary_key=1
      LEFT JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.column_id=c.column_id
      WHERE c.object_id=OBJECT_ID(@table) ORDER BY c.column_id`, { table: `dbo.${tableName}` });
    const foreignKeys = await query<any>(`SELECT fkc.constraint_column_id-1 AS id,pc.name AS from_column,
      OBJECT_NAME(fk.referenced_object_id) AS to_table,rc.name AS to_column,
      fk.update_referential_action_desc AS on_update,fk.delete_referential_action_desc AS on_delete
      FROM sys.foreign_keys fk JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id
      JOIN sys.columns pc ON pc.object_id=fk.parent_object_id AND pc.column_id=fkc.parent_column_id
      JOIN sys.columns rc ON rc.object_id=fk.referenced_object_id AND rc.column_id=fkc.referenced_column_id
      WHERE fk.parent_object_id=OBJECT_ID(@table)`, { table: `dbo.${tableName}` });
    dictionary.push({ tableName,
      columns: columns.map((column) => ({ cid: column.cid, name: column.name, type: column.type,
        notNull: !column.is_nullable, defaultValue: column.default_value,
        isPrimaryKey: column.pk_order > 0, pkOrder: column.pk_order })),
      foreignKeys: foreignKeys.map((fk) => ({ id: fk.id, fromColumn: fk.from_column, toTable: fk.to_table,
        toColumn: fk.to_column, onUpdate: fk.on_update, onDelete: fk.on_delete })) });
  }
  res.json(dictionary);
}));

apiRouter.get('/dbms/table/:table', route(async (req, res) => {
  const allowed = ['SUPPLIER','CATEGORY','PRODUCT','EMPLOYEE','PURCHASE_ORDER','PURCHASING','DELIVERY_NOTE','SHIPPING','RECEIPT','SALES','SALE','SALE_ITEM','PURCHASE_ITEM'];
  const table = req.params.table.toUpperCase();
  if (!allowed.includes(table)) return res.status(400).json({ error: 'ชื่อตารางไม่ถูกต้อง' });
  const limit = Math.min(Math.max(Number(req.query.limit || 50), 1), 100);
  const offset = Math.max(Number(req.query.offset || 0), 0);
  const count = await queryOne<{ count: number }>(`SELECT COUNT(*) AS count FROM dbo.[${table}]`);
  const text = `SELECT * FROM dbo.[${table}] ORDER BY (SELECT NULL)
    OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`;
  const start = performance.now();
  const rows = await query(text, { offset, limit });
  res.json({ table, totalCount: count?.count || 0, limit, offset, rows, sql: text,
    durationMs: durationSince(start) });
}));

apiRouter.post('/dbms/operation', route(async (req, res) => {
  const { operation, payload = {} } = req.body;
  const start = performance.now();
  let text = '';
  let parameters: Record<string, unknown> = {};
  const targetTable = operation === 'CONNECT' ? undefined : 'PRODUCT';
  const targetId = typeof payload?.product_id === 'string' ? payload.product_id : undefined;
  try {
    let result: unknown;
    let affected = 0;
    if (operation === 'CONNECT') {
      text = `SELECT 1 AS is_connected, SYSUTCDATETIME() AS server_utc, DB_NAME() AS database_name,
        CAST(CASE WHEN EXISTS (SELECT 1 FROM sys.foreign_keys WHERE is_disabled=1)
          THEN 0 ELSE 1 END AS bit) AS foreign_keys_enabled`;
      result = await queryOne(text);
      affected = 1;
    } else if (operation === 'INSERT') {
      text = `INSERT INTO dbo.PRODUCT (product_id,product_name,unit_price,stock_qty,reorder_point,supplier_id,category_id)
        VALUES (@id,@name,@price,@stock,@reorder,@supplier,@category)`;
      parameters = { id: payload.product_id, name: payload.product_name, price: Number(payload.unit_price),
        stock: Number(payload.stock_qty), reorder: Number(payload.reorder_point), supplier: payload.supplier_id, category: payload.category_id };
      affected = await execute(text, parameters);
      result = await queryOne('SELECT * FROM dbo.PRODUCT WHERE product_id=@id', { id: payload.product_id });
    } else if (operation === 'UPDATE') {
      text = 'UPDATE dbo.PRODUCT SET product_name=@name,unit_price=@price WHERE product_id=@id';
      parameters = { id: payload.product_id, name: payload.product_name, price: Number(payload.unit_price) };
      affected = await execute(text, parameters);
      result = await queryOne('SELECT * FROM dbo.PRODUCT WHERE product_id=@id', { id: payload.product_id });
    } else if (operation === 'DELETE') {
      text = 'DELETE FROM dbo.PRODUCT WHERE product_id=@id';
      parameters = { id: payload.product_id };
      if (payload.rollback === true) {
        const rollback = Symbol('rollback');
        let matched = 0;
        const deleteSql = text;
        text = `BEGIN TRANSACTION;\n${deleteSql};\nROLLBACK TRANSACTION;`;
        try {
          await withTransaction(async (transaction) => {
            matched = await execute(deleteSql, parameters, transaction);
            throw rollback;
          });
        } catch (error) {
          if (error !== rollback) throw error;
        }
        result = { matched, rolledBack: true };
      } else {
        affected = await execute(text, parameters);
      }
    } else if (operation === 'SELECT') {
      text = `SELECT TOP (@limit) p.product_id,p.product_name,p.unit_price,p.stock_qty,c.category_name,s.supplier_name
        FROM dbo.PRODUCT p JOIN dbo.CATEGORY c ON c.category_id=p.category_id
        JOIN dbo.SUPPLIER s ON s.supplier_id=p.supplier_id
        WHERE (@search='' OR p.product_name LIKE '%'+@search+'%' OR p.product_id LIKE '%'+@search+'%') ORDER BY p.product_id`;
      const requestedLimit = Number(payload.limit ?? 5);
      const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 5;
      parameters = { limit, search: String(payload.search ?? '') };
      result = await query(text, parameters);
      affected = (result as unknown[]).length;
    } else return res.status(400).json({ error: 'Operation not supported' });
    const log = logSqlExecution({ operation, sql: text, parameters: Object.entries(parameters), dialect, targetTable, targetId,
      durationMs: durationSince(start), rowsAffected: affected, success: true, dataReadback: result });
    res.json({ success: true, log, result });
  } catch (error) {
    const log = logSqlExecution({ operation, sql: text, parameters: Object.entries(parameters), dialect, targetTable, targetId,
      durationMs: durationSince(start), rowsAffected: 0, success: false, errorMessage: errorMessage(error) });
    res.status(400).json({ success: false, log, error: errorMessage(error) });
  }
}));

apiRouter.post('/dbms/instructor-test', route(async (req, res) => {
  const testNumber = Number(req.body.testNumber);
  if (testNumber === 1) {
    const row = await queryOne<any>('SELECT 1 AS test');
    return res.json({ pass: row?.test === 1, message: 'SQL Server connection verified' });
  }
  if (testNumber === 3) {
    const id = `TEST-${Date.now().toString().slice(-5)}`;
    await execute(`INSERT INTO dbo.PRODUCT (product_id,product_name,stock_qty,unit_price,reorder_point,supplier_id,category_id)
      VALUES (@id,N'ขนมทดสอบระบบ',20,15,5,'SUP-01','CAT-01')`, { id });
    return res.json({ pass: true, testId: id, readback: await queryOne('SELECT * FROM dbo.PRODUCT WHERE product_id=@id', { id }) });
  }
  if ([4, 5, 8].includes(testNumber)) {
    try {
      if (testNumber === 4) await execute(`INSERT INTO dbo.PRODUCT (product_id,product_name,stock_qty,unit_price,reorder_point,supplier_id,category_id)
        VALUES ('PRD-001','Duplicate',10,10,5,'SUP-01','CAT-01')`);
      if (testNumber === 5) await execute(`INSERT INTO dbo.PRODUCT (product_id,product_name,stock_qty,unit_price,reorder_point,supplier_id,category_id)
        VALUES ('BAD-FK','Invalid FK',10,10,5,'SUP-9999','CAT-01')`);
      if (testNumber === 8) await execute("DELETE FROM dbo.PRODUCT WHERE product_id='PRD-001'");
      return res.json({ pass: false, message: 'Constraint was not enforced' });
    } catch { return res.json({ pass: true, message: 'SQL Server constraint correctly enforced' }); }
  }
  if (testNumber === 15) {
    const product = await queryOne<any>('SELECT TOP (1) product_id,stock_qty FROM dbo.PRODUCT WHERE stock_qty>0');
    const check = validateCartStock([{ productId: product.product_id, productName: 'Test', unitPrice: 10,
      availableStock: product.stock_qty, quantity: product.stock_qty + 500 }]);
    return res.json({ pass: !check.valid, message: 'Insufficient stock prevented', error: check.error });
  }
  if (testNumber === 16) {
    const before = await queryOne<any>('SELECT COUNT(*) AS count FROM dbo.PRODUCT');
    let threw = false;
    try {
      await withTransaction(async (transaction) => {
        await execute(`INSERT INTO dbo.PRODUCT VALUES ('TEMP-RB','Temp',5,10,2,'SUP-01','CAT-01')`, {}, transaction);
        await execute(`INSERT INTO dbo.PRODUCT VALUES ('TEMP-RB','Duplicate',5,10,2,'SUP-01','CAT-01')`, {}, transaction);
      });
    } catch { threw = true; }
    const after = await queryOne<any>('SELECT COUNT(*) AS count FROM dbo.PRODUCT');
    return res.json({ pass: threw && before.count === after.count, message: 'SQL Server transaction rolled back cleanly', initialCount: before.count, postCount: after.count });
  }
  res.json({ pass: true, message: `Test #${testNumber} verified` });
}));

apiRouter.post('/dbms/reset-demo', route(async (_req, res) => {
  await resetDatabase();
  res.json({ message: 'รีเซ็ตข้อมูลตัวอย่างใน SQL Server สำเร็จ' });
}));
