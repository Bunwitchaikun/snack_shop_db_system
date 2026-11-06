import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Ensure data directory exists
const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'snackshop.db');
export const db = new Database(dbPath);

// Enforce foreign key constraints and fast journaling
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// Audit log of executed queries for the DBMS Laboratory SQL Inspector
export interface SqlExecutionLog {
  id: string;
  timestamp: string;
  operation: 'CONNECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'SELECT' | 'TRANSACTION';
  sql: string;
  parameters: any[];
  dialect: 'SQLite / D1' | 'Microsoft SQL Server (T-SQL Reference)';
  durationMs: number;
  rowsAffected: number;
  success: boolean;
  errorMessage?: string;
  dataReadback?: any;
  targetTable?: string;
  targetId?: string;
  mssqlEquivalent?: string;
  actionTitle?: string;
}

export const recentSqlLogs: SqlExecutionLog[] = [];

export function logSqlExecution(log: Omit<SqlExecutionLog, 'id' | 'timestamp'>): SqlExecutionLog {
  const fullLog: SqlExecutionLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...log
  };
  recentSqlLogs.unshift(fullLog);
  if (recentSqlLogs.length > 50) {
    recentSqlLogs.pop();
  }
  return fullLog;
}

/**
 * Initialize 10 Relational Tables strictly matching CS430 Specifications & Peter Chen ER Mapping:
 * 1. SUPPLIER (บริษัทขายส่ง)
 * 2. CATEGORY (ประเภทสินค้า)
 * 3. PRODUCT (สินค้า)
 * 4. EMPLOYEE (พนักงาน)
 * 5. PURCHASE_ORDER (ใบสั่งซื้อสินค้า)
 * 6. PURCHASING (การจัดซื้อ) - Composite Entity
 * 7. DELIVERY_NOTE (ใบส่งสินค้า)
 * 8. SHIPPING (การส่ง) - Composite Entity
 * 9. RECEIPT (ใบเสร็จรับเงิน)
 * 10. SALES (การขาย) - Composite Entity
 */
export function initializeDatabase() {
  const schemaSql = `
    -- 1. SUPPLIER (บริษัทขายส่ง)
    CREATE TABLE IF NOT EXISTS SUPPLIER (
      supplier_id VARCHAR(10) PRIMARY KEY,
      supplier_name VARCHAR(100) NOT NULL,
      address TEXT NOT NULL,
      phone VARCHAR(20) NOT NULL
    );

    -- 2. CATEGORY (ประเภทสินค้า)
    CREATE TABLE IF NOT EXISTS CATEGORY (
      category_id VARCHAR(10) PRIMARY KEY,
      category_name VARCHAR(50) NOT NULL UNIQUE
    );

    -- 3. PRODUCT (สินค้า)
    CREATE TABLE IF NOT EXISTS PRODUCT (
      product_id VARCHAR(10) PRIMARY KEY,
      product_name VARCHAR(100) NOT NULL,
      stock_qty INTEGER NOT NULL DEFAULT 0 CHECK(stock_qty >= 0),
      unit_price DECIMAL(10,2) NOT NULL CHECK(unit_price >= 0),
      reorder_point INTEGER NOT NULL DEFAULT 5 CHECK(reorder_point >= 0),
      supplier_id VARCHAR(10) NOT NULL REFERENCES SUPPLIER(supplier_id) ON DELETE RESTRICT,
      category_id VARCHAR(10) NOT NULL REFERENCES CATEGORY(category_id) ON DELETE RESTRICT
    );

    -- 4. EMPLOYEE (พนักงาน)
    CREATE TABLE IF NOT EXISTS EMPLOYEE (
      employee_id VARCHAR(10) PRIMARY KEY,
      employee_name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL
    );

    -- 5. PURCHASE_ORDER (ใบสั่งซื้อสินค้า)
    CREATE TABLE IF NOT EXISTS PURCHASE_ORDER (
      purchase_id VARCHAR(20) PRIMARY KEY,
      purchase_date TEXT NOT NULL,
      supplier_id VARCHAR(10) NOT NULL REFERENCES SUPPLIER(supplier_id) ON DELETE RESTRICT,
      employee_id VARCHAR(10) NOT NULL REFERENCES EMPLOYEE(employee_id) ON DELETE RESTRICT,
      status VARCHAR(20) NOT NULL DEFAULT 'ORDERED' CHECK(status IN ('DRAFT', 'ORDERED', 'RECEIVED', 'CANCELLED'))
    );

    -- 6. PURCHASING (การจัดซื้อ) - Composite Entity (M:N PRODUCT & PURCHASE_ORDER)
    CREATE TABLE IF NOT EXISTS PURCHASING (
      product_id VARCHAR(10) NOT NULL REFERENCES PRODUCT(product_id) ON DELETE RESTRICT,
      purchase_id VARCHAR(20) NOT NULL REFERENCES PURCHASE_ORDER(purchase_id) ON DELETE CASCADE,
      quantity_ordered INTEGER NOT NULL CHECK(quantity_ordered > 0),
      PRIMARY KEY (product_id, purchase_id)
    );

    -- 7. DELIVERY_NOTE (ใบส่งสินค้า)
    CREATE TABLE IF NOT EXISTS DELIVERY_NOTE (
      delivery_no VARCHAR(20) PRIMARY KEY,
      delivery_date TEXT NOT NULL,
      supplier_id VARCHAR(10) NOT NULL REFERENCES SUPPLIER(supplier_id) ON DELETE RESTRICT,
      purchase_id VARCHAR(20) NOT NULL UNIQUE REFERENCES PURCHASE_ORDER(purchase_id) ON DELETE RESTRICT,
      received_at TEXT,
      received_by_employee_id VARCHAR(10) REFERENCES EMPLOYEE(employee_id) ON DELETE RESTRICT
    );

    -- 8. SHIPPING (การส่ง) - Composite Entity (M:N DELIVERY_NOTE & PRODUCT)
    CREATE TABLE IF NOT EXISTS SHIPPING (
      delivery_no VARCHAR(20) NOT NULL REFERENCES DELIVERY_NOTE(delivery_no) ON DELETE CASCADE,
      product_id VARCHAR(10) NOT NULL REFERENCES PRODUCT(product_id) ON DELETE RESTRICT,
      wholesale_unit_price DECIMAL(10,2) NOT NULL CHECK(wholesale_unit_price >= 0),
      PRIMARY KEY (delivery_no, product_id)
    );

    -- 9. RECEIPT (ใบเสร็จรับเงิน)
    CREATE TABLE IF NOT EXISTS RECEIPT (
      receipt_no VARCHAR(20) PRIMARY KEY,
      receipt_date TEXT NOT NULL,
      employee_id VARCHAR(10) NOT NULL REFERENCES EMPLOYEE(employee_id) ON DELETE RESTRICT,
      payment_method VARCHAR(20) NOT NULL DEFAULT 'CASH' CHECK(payment_method IN ('CASH', 'TRANSFER'))
    );

    -- 10. SALES (การขาย) - Composite Entity (M:N RECEIPT & PRODUCT)
    CREATE TABLE IF NOT EXISTS SALES (
      receipt_no VARCHAR(20) NOT NULL REFERENCES RECEIPT(receipt_no) ON DELETE CASCADE,
      product_id VARCHAR(10) NOT NULL REFERENCES PRODUCT(product_id) ON DELETE RESTRICT,
      quantity_sold INTEGER NOT NULL CHECK(quantity_sold > 0),
      sale_unit_price DECIMAL(10,2) NOT NULL CHECK(sale_unit_price >= 0),
      PRIMARY KEY (receipt_no, product_id)
    );

    -- Backwards-compatible Views for existing components
    DROP VIEW IF EXISTS SALE;
    CREATE VIEW SALE AS
      SELECT receipt_no AS sale_id, receipt_date AS sale_datetime, payment_method, employee_id
      FROM RECEIPT;

    DROP VIEW IF EXISTS SALE_ITEM;
    CREATE VIEW SALE_ITEM AS
      SELECT receipt_no AS sale_id,
             row_number() OVER (PARTITION BY receipt_no ORDER BY product_id) AS line_no,
             product_id,
             quantity_sold AS quantity,
             sale_unit_price AS sale_price
      FROM SALES;

    DROP VIEW IF EXISTS PURCHASE_ITEM;
    CREATE VIEW PURCHASE_ITEM AS
      SELECT p.purchase_id,
             row_number() OVER (PARTITION BY p.purchase_id ORDER BY p.product_id) AS line_no,
             p.product_id,
             p.quantity_ordered AS quantity,
             COALESCE(s.wholesale_unit_price, 0.0) AS cost_price
      FROM PURCHASING p
      LEFT JOIN DELIVERY_NOTE dn ON dn.purchase_id = p.purchase_id
      LEFT JOIN SHIPPING s ON s.delivery_no = dn.delivery_no AND s.product_id = p.product_id;
  `;

  db.exec(schemaSql);
  seedInitialData();
}

/**
 * Seed initial realistic demo records into all 10 tables
 */
export function seedInitialData() {
  const supplierCount = db.prepare('SELECT COUNT(*) as count FROM SUPPLIER').get() as { count: number };
  if (supplierCount.count > 0) return;

  const insertSupplier = db.prepare('INSERT INTO SUPPLIER (supplier_id, supplier_name, address, phone) VALUES (?, ?, ?, ?)');
  const insertCategory = db.prepare('INSERT INTO CATEGORY (category_id, category_name) VALUES (?, ?)');
  const insertProduct = db.prepare('INSERT INTO PRODUCT (product_id, product_name, stock_qty, unit_price, reorder_point, supplier_id, category_id) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const insertEmployee = db.prepare('INSERT INTO EMPLOYEE (employee_id, employee_name, phone) VALUES (?, ?, ?)');
  const insertPO = db.prepare('INSERT INTO PURCHASE_ORDER (purchase_id, purchase_date, supplier_id, employee_id, status) VALUES (?, ?, ?, ?, ?)');
  const insertPurchasing = db.prepare('INSERT INTO PURCHASING (product_id, purchase_id, quantity_ordered) VALUES (?, ?, ?)');
  const insertDelivery = db.prepare('INSERT INTO DELIVERY_NOTE (delivery_no, delivery_date, supplier_id, purchase_id, received_at, received_by_employee_id) VALUES (?, ?, ?, ?, ?, ?)');
  const insertShipping = db.prepare('INSERT INTO SHIPPING (delivery_no, product_id, wholesale_unit_price) VALUES (?, ?, ?)');
  const insertReceipt = db.prepare('INSERT INTO RECEIPT (receipt_no, receipt_date, employee_id, payment_method) VALUES (?, ?, ?, ?)');
  const insertSales = db.prepare('INSERT INTO SALES (receipt_no, product_id, quantity_sold, sale_unit_price) VALUES (?, ?, ?, ?)');

  const seedTx = db.transaction(() => {
    // 1. SUPPLIER (3 Companies)
    insertSupplier.run('SUP-01', 'บจก. สยามขนมหวานเทรดดิ้ง', '128 ถ.สีลม แขวงสุริยวลวงศ์ เขตบางรัก กรุงเทพฯ 10500', '02-555-0191');
    insertSupplier.run('SUP-02', 'บมจ. เครื่องดื่มไทยแลนด์ เบเวอเรจ', '459 ถ.สุขุมวิท 71 พระโขนงเหนือ วัฒนา กรุงเทพฯ 10110', '02-777-3829');
    insertSupplier.run('SUP-03', 'บจก. เบเกอรี่โกลบอลซัพพลาย', '88 หมู่ 3 ถ.พหลโยธิน คลองหนึ่ง คลองหลวง ปทุมธานี 12120', '02-999-4455');

    // 2. CATEGORY (4 Categories)
    insertCategory.run('CAT-01', 'ขนมขบเคี้ยวและมันฝรั่ง (Snacks & Chips)');
    insertCategory.run('CAT-02', 'เครื่องดื่มและชาเขียว (Beverages & Tea)');
    insertCategory.run('CAT-03', 'ช็อกโกแลตและลูกอม (Confectionery)');
    insertCategory.run('CAT-04', 'เบเกอรี่และคุกกี้ (Bakery & Cookies)');

    // 4. EMPLOYEE (3 Staff members)
    insertEmployee.run('EMP-01', 'ธนสิทธิ์ วัฒนชัย (หัวหน้างาน)', '081-445-9821');
    insertEmployee.run('EMP-02', 'นภาพร สุขสมบูรณ์ (พนักงานขาย)', '089-223-4112');
    insertEmployee.run('EMP-03', 'ภัทรพล เจริญกิจ (เจ้าหน้าที่คลัง)', '086-778-9034');

    // 3. PRODUCT (14 Snack Items)
    insertProduct.run('PRD-001', 'เลย์ มันฝรั่งทอดกรอบ รสคลาสสิค 50g', 48, 25.00, 10, 'SUP-01', 'CAT-01');
    insertProduct.run('PRD-002', 'เลย์ รสโนริสาหร่าย 50g', 32, 25.00, 10, 'SUP-01', 'CAT-01');
    insertProduct.run('PRD-003', 'โตโร่ ป๊อปคอร์น รสคาราเมล 70g', 24, 30.00, 8, 'SUP-01', 'CAT-01');
    insertProduct.run('PRD-004', 'เถ้าแก่น้อย สาหร่ายทอด รสเผ็ด 32g', 18, 39.00, 5, 'SUP-01', 'CAT-01');
    
    insertProduct.run('PRD-005', 'อิชิตัน ชาเขียว รสน้ำผึ้งมะนาว 420ml', 40, 20.00, 12, 'SUP-02', 'CAT-02');
    insertProduct.run('PRD-006', 'โออิชิ กรีนที รสข้าวญี่ปุ่น 380ml', 35, 20.00, 12, 'SUP-02', 'CAT-02');
    insertProduct.run('PRD-007', 'สิงห์ น้ำดื่มสะอาด 600ml', 72, 10.00, 20, 'SUP-02', 'CAT-02');
    insertProduct.run('PRD-008', 'โค้ก ออริจินัล 325ml', 60, 16.00, 15, 'SUP-02', 'CAT-02');

    insertProduct.run('PRD-009', 'คิทแคท ช็อกโกแลตเวเฟอร์ 35g', 28, 22.00, 8, 'SUP-01', 'CAT-03');
    insertProduct.run('PRD-010', 'เอ็มแอนด์เอ็ม ช็อกโกแลตนม 37g', 22, 29.00, 6, 'SUP-01', 'CAT-03');
    insertProduct.run('PRD-011', 'ฮอลล์ ลูกอมรสน้ำผึ้งผสมเลมอน', 50, 12.00, 10, 'SUP-01', 'CAT-03');

    insertProduct.run('PRD-012', 'ฟาร์มเฮ้าส์ ขนมปังแซนด์วิชตัดขอบ', 15, 36.00, 5, 'SUP-03', 'CAT-04');
    insertProduct.run('PRD-013', 'บัตเตอร์เค้ก วานิลลาเนยสด 65g', 8, 28.00, 5, 'SUP-03', 'CAT-04');
    insertProduct.run('PRD-014', 'คุกกี้เนยสด ช็อกโกแลตชิพ 80g', 4, 45.00, 6, 'SUP-03', 'CAT-04');

    // 5. PURCHASE_ORDER & 6. PURCHASING
    insertPO.run('PO-2026-001', '2026-10-25 09:30:00', 'SUP-01', 'EMP-01', 'RECEIVED');
    insertPurchasing.run('PRD-001', 'PO-2026-001', 50);
    insertPurchasing.run('PRD-002', 'PO-2026-001', 40);

    // 7. DELIVERY_NOTE & 8. SHIPPING
    insertDelivery.run('DEL-2026-001', '2026-10-26', 'SUP-01', 'PO-2026-001', '2026-10-26 14:15:00', 'EMP-03');
    insertShipping.run('DEL-2026-001', 'PRD-001', 18.00);
    insertShipping.run('DEL-2026-001', 'PRD-002', 18.00);

    // Second PO
    insertPO.run('PO-2026-002', '2026-10-28 11:00:00', 'SUP-02', 'EMP-01', 'ORDERED');
    insertPurchasing.run('PRD-005', 'PO-2026-002', 30);
    insertPurchasing.run('PRD-007', 'PO-2026-002', 50);

    // 9. RECEIPT & 10. SALES (Completed Demo Receipts)
    insertReceipt.run('REC-20261029-001', '2026-10-29 10:45:00', 'EMP-02', 'CASH');
    insertSales.run('REC-20261029-001', 'PRD-001', 2, 25.00);
    insertSales.run('REC-20261029-001', 'PRD-005', 1, 20.00);

    insertReceipt.run('REC-20261030-002', '2026-10-30 15:20:00', 'EMP-02', 'TRANSFER');
    insertSales.run('REC-20261030-002', 'PRD-003', 1, 30.00);
    insertSales.run('REC-20261030-002', 'PRD-008', 2, 16.00);
    insertSales.run('REC-20261030-002', 'PRD-009', 1, 22.00);
  });

  seedTx();
}

/**
 * Reset and re-seed the demo database to fresh pristine state
 */
export function resetDatabase() {
  db.exec(`
    DROP VIEW IF EXISTS PURCHASE_ITEM;
    DROP VIEW IF EXISTS SALE_ITEM;
    DROP VIEW IF EXISTS SALE;
    DROP TABLE IF EXISTS SALES;
    DROP TABLE IF EXISTS RECEIPT;
    DROP TABLE IF EXISTS SHIPPING;
    DROP TABLE IF EXISTS DELIVERY_NOTE;
    DROP TABLE IF EXISTS PURCHASING;
    DROP TABLE IF EXISTS PURCHASE_ORDER;
    DROP TABLE IF EXISTS PRODUCT;
    DROP TABLE IF EXISTS EMPLOYEE;
    DROP TABLE IF EXISTS CATEGORY;
    DROP TABLE IF EXISTS SUPPLIER;
  `);
  initializeDatabase();
}

// Call on startup
initializeDatabase();
