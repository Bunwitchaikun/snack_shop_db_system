export interface Supplier {
  supplier_id: string;
  supplier_name: string;
  phone: string;
  address: string;
  product_count?: number;
  purchase_order_count?: number;
}

export interface Category {
  category_id: string;
  category_name: string;
  product_count?: number;
}

export interface Product {
  product_id: string;
  product_name: string;
  unit_price: number;
  stock_qty: number;
  reorder_point: number;
  supplier_id: string;
  supplier_name?: string;
  category_id: string;
  category_name?: string;
}

export interface Employee {
  employee_id: string;
  employee_name: string;
  phone: string;
  sales_count?: number;
  purchase_order_count?: number;
}

export interface PurchaseItem {
  purchase_id: string;
  line_no: number;
  product_id: string;
  product_name?: string;
  quantity: number;
  cost_price: number;
  current_stock?: number;
}

export interface PurchaseOrder {
  purchase_id: string;
  purchase_date: string;
  status: 'DRAFT' | 'ORDERED' | 'RECEIVED' | 'CANCELLED';
  supplier_id: string;
  supplier_name?: string;
  supplier_phone?: string;
  employee_id: string;
  employee_name?: string;
  total_amount?: number;
  line_count?: number;
  delivery_id?: string;
  supplier_note_no?: string;
  delivery_date?: string;
  received_at?: string;
  received_by_name?: string;
  items?: PurchaseItem[];
}

export interface DeliveryNote {
  delivery_id: string;
  purchase_id: string;
  supplier_id: string;
  supplier_note_no: string;
  delivery_date: string;
  received_at: string;
  received_by_employee_id: string;
}

export interface SaleItem {
  sale_id: string;
  line_no: number;
  product_id: string;
  product_name?: string;
  quantity: number;
  sale_price: number;
  category_name?: string;
}

export interface Sale {
  sale_id: string;
  sale_datetime: string;
  payment_method: 'CASH' | 'TRANSFER';
  employee_id: string;
  employee_name?: string;
  total_amount?: number;
  total_quantity?: number;
  item_count?: number;
  items?: SaleItem[];
  grandTotal?: number;
}

export interface SqlLog {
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

export interface SqlNotification {
  id: string;
  timestamp: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
  log: SqlLog;
}

export interface DbHealth {
  status: string;
  connected: boolean;
  engine: string;
  database: string;
  foreignKeysEnforced: boolean;
  bangkokTime: string;
  durationMs: number;
  tableCounts: Record<string, number>;
  externalMssqlStatus: string;
}

export interface DataDictionaryTable {
  tableName: string;
  columns: {
    cid: number;
    name: string;
    type: string;
    notNull: boolean;
    defaultValue: any;
    isPrimaryKey: boolean;
    pkOrder: number;
  }[];
  foreignKeys: {
    id: number;
    fromColumn: string;
    toTable: string;
    toColumn: string;
    onUpdate: string;
    onDelete: string;
  }[];
}
