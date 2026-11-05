/**
 * Pure business logic for Snack Shop DBMS
 * Decoupled from UI and database drivers for high-speed unit testing.
 */

export interface CartItemInput {
  productId: string;
  productName: string;
  unitPrice: number;
  availableStock: number;
  quantity: number;
}

export interface PurchaseLineInput {
  productId: string;
  quantity: number;
  costPrice: number;
  productSupplierId: string;
}

/**
 * Validates cart items for atomic POS sale checkout.
 * Checks for positive quantities and sufficient stock.
 */
export function validateCartStock(items: CartItemInput[]): { valid: boolean; error?: string } {
  if (!items || items.length === 0) {
    return { valid: false, error: 'ตะกร้าสินค้าว่างเปล่า (Cart is empty)' };
  }

  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.productId)) {
      return { valid: false, error: `พบสินค้าซ้ำในรายการขายเดียวกัน: ${item.productId}` };
    }
    seen.add(item.productId);

    if (item.quantity <= 0 || !Number.isInteger(item.quantity)) {
      return { valid: false, error: `จำนวนสินค้าต้องเป็นจำนวนเต็มบวก: ${item.productName}` };
    }

    if (item.quantity > item.availableStock) {
      return {
        valid: false,
        error: `สินค้าคงคลังไม่เพียงพอสำหรับ ${item.productName} (มีอยู่ ${item.availableStock} ชิ้น, ต้องการ ${item.quantity} ชิ้น)`
      };
    }
  }

  return { valid: true };
}

/**
 * Calculates sale total and line item snapshots.
 */
export function calculateSaleTotals(items: { quantity: number; unitPrice: number }[]): {
  itemCount: number;
  totalQuantity: number;
  totalAmount: number;
} {
  const itemCount = items.length;
  let totalQuantity = 0;
  let totalAmount = 0;

  for (const item of items) {
    totalQuantity += item.quantity;
    totalAmount += Math.round(item.quantity * item.unitPrice * 100) / 100;
  }

  return {
    itemCount,
    totalQuantity,
    totalAmount: Math.round(totalAmount * 100) / 100
  };
}

/**
 * Validates Purchase Order items against the order's supplier.
 * Rule: Each product on the order MUST belong to the order's supplier.
 */
export function validatePurchaseSupplierRules(
  orderSupplierId: string,
  lines: PurchaseLineInput[]
): { valid: boolean; error?: string } {
  if (!orderSupplierId) {
    return { valid: false, error: 'ต้องระบุผู้จัดจำหน่าย (Supplier required)' };
  }

  if (!lines || lines.length === 0) {
    return { valid: false, error: 'ใบสั่งซื้อต้องมีรายการสินค้าอย่างน้อย 1 รายการ' };
  }

  const seen = new Set<string>();
  for (const line of lines) {
    if (seen.has(line.productId)) {
      return { valid: false, error: `สินค้า ${line.productId} ซ้ำในใบสั่งซื้อเดียวกัน` };
    }
    seen.add(line.productId);

    if (line.quantity <= 0) {
      return { valid: false, error: 'จำนวนสั่งซื้อต้องมากกว่า 0' };
    }

    if (line.costPrice < 0) {
      return { valid: false, error: 'ราคาทุนต้องไม่ติดลบ' };
    }

    if (line.productSupplierId !== orderSupplierId) {
      return {
        valid: false,
        error: `สินค้า ${line.productId} ไม่ได้มาจากผู้จัดจำหน่าย ${orderSupplierId} (ผิดกฎ Supplier Matching Rule)`
      };
    }
  }

  return { valid: true };
}

/**
 * Validates Purchase Order status transitions:
 * Allowed: DRAFT -> ORDERED -> RECEIVED or DRAFT/ORDERED -> CANCELLED
 * Disallowed: RECEIVED -> anything else, CANCELLED -> anything else
 */
export function canTransitionPOStatus(currentStatus: string, targetStatus: string): boolean {
  if (currentStatus === targetStatus) return true;
  if (currentStatus === 'RECEIVED' || currentStatus === 'CANCELLED') return false;

  if (currentStatus === 'DRAFT') {
    return targetStatus === 'ORDERED' || targetStatus === 'CANCELLED';
  }
  if (currentStatus === 'ORDERED') {
    return targetStatus === 'RECEIVED' || targetStatus === 'CANCELLED';
  }

  return false;
}

/**
 * Compiles educational SQL Dialect comparison for SQLite (Sites D1) vs T-SQL (Microsoft SQL Server).
 */
export function getDialectComparison(operation: 'INSERT' | 'UPDATE' | 'DELETE' | 'SELECT' | 'TRANSACTION'): {
  sqlite: string;
  tsql: string;
  notes: string;
} {
  switch (operation) {
    case 'INSERT':
      return {
        sqlite: `INSERT INTO PRODUCT (product_id, product_name, unit_price, stock_qty, reorder_point, supplier_id, category_id)\nVALUES (?, ?, ?, ?, ?, ?, ?);`,
        tsql: `INSERT INTO PRODUCT (product_id, product_name, unit_price, stock_qty, reorder_point, supplier_id, category_id)\nVALUES (@product_id, @product_name, @unit_price, @stock_qty, @reorder_point, @supplier_id, @category_id);`,
        notes: `SQLite/D1 uses positional '?' placeholders; T-SQL uses named parameters '@param'.`
      };
    case 'UPDATE':
      return {
        sqlite: `UPDATE PRODUCT SET unit_price = ?, stock_qty = ? WHERE product_id = ?;`,
        tsql: `UPDATE PRODUCT SET unit_price = @unit_price, stock_qty = @stock_qty WHERE product_id = @product_id;`,
        notes: `Both engines support standard UPDATE syntax; T-SQL allows OUTPUT inserted.* clause.`
      };
    case 'DELETE':
      return {
        sqlite: `DELETE FROM PRODUCT WHERE product_id = ?;`,
        tsql: `DELETE FROM PRODUCT WHERE product_id = @product_id;`,
        notes: `Foreign Key constraints (ON DELETE RESTRICT) prevent deletion of records with child references in both engines.`
      };
    case 'SELECT':
      return {
        sqlite: `SELECT p.product_id, p.product_name, p.unit_price, p.stock_qty, c.category_name, s.supplier_name\nFROM PRODUCT p\nJOIN CATEGORY c ON p.category_id = c.category_id\nJOIN SUPPLIER s ON p.supplier_id = s.supplier_id\nWHERE p.stock_qty <= p.reorder_point\nORDER BY p.stock_qty ASC\nLIMIT 10 OFFSET 0;`,
        tsql: `SELECT p.product_id, p.product_name, p.unit_price, p.stock_qty, c.category_name, s.supplier_name\nFROM PRODUCT p\nJOIN CATEGORY c ON p.category_id = c.category_id\nJOIN SUPPLIER s ON p.supplier_id = s.supplier_id\nWHERE p.stock_qty <= p.reorder_point\nORDER BY p.stock_qty ASC\nOFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY;`,
        notes: `SQLite uses LIMIT/OFFSET while T-SQL uses ANSI SQL:2008 OFFSET-FETCH.`
      };
    case 'TRANSACTION':
      return {
        sqlite: `BEGIN TRANSACTION;\n-- Atomic receiving / checkout operations\nCOMMIT; -- or ROLLBACK;`,
        tsql: `BEGIN TRANSACTION;\nBEGIN TRY\n  -- Atomic receiving / checkout operations\n  COMMIT TRANSACTION;\nEND TRY\nBEGIN CATCH\n  ROLLBACK TRANSACTION;\n  THROW;\nEND CATCH;`,
        tsqlNotes: `T-SQL supports explicit BEGIN TRY / END TRY and BEGIN CATCH blocks.`
      } as any;
  }
}
