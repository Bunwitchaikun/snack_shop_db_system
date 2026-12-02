import 'dotenv/config';
import sql from 'mssql/msnodesqlv8';
import { seedData } from './seedData.ts';

const databaseName = process.env.DB_NAME || 'SnackShopDB';
const databaseServer = process.env.DB_SERVER || 'localhost\\SQLEXPRESS';
const useWindowsAuthentication = (process.env.DB_AUTH || 'windows').toLowerCase() !== 'sql';

if (!/^[A-Za-z0-9_]+$/.test(databaseName)) {
  throw new Error('DB_NAME may contain only letters, numbers, and underscores.');
}

function boolEnv(name: string, fallback: boolean) {
  const value = process.env[name];
  return value == null ? fallback : value.toLowerCase() === 'true';
}

function connectionConfig(database: string): sql.config {
  const config: sql.config = {
    server: databaseServer,
    database,
    driver: process.env.DB_ODBC_DRIVER || 'ODBC Driver 18 for SQL Server',
    pool: { min: 0, max: 10, idleTimeoutMillis: 30_000 },
    options: {
      trustedConnection: useWindowsAuthentication,
      encrypt: boolEnv('DB_ENCRYPT', false),
      trustServerCertificate: boolEnv('DB_TRUST_SERVER_CERTIFICATE', true),
    },
  };

  if (!useWindowsAuthentication) {
    if (!process.env.DB_USER || !process.env.DB_PASSWORD) {
      throw new Error('DB_USER and DB_PASSWORD are required when DB_AUTH=sql.');
    }
    config.user = process.env.DB_USER;
    config.password = process.env.DB_PASSWORD;
  }
  return config;
}

let pool: sql.ConnectionPool | undefined;

export async function getPool(): Promise<sql.ConnectionPool> {
  if (pool?.connected) return pool;
  pool = await new sql.ConnectionPool(connectionConfig(databaseName)).connect();
  pool.on('error', (error) => console.error('SQL Server pool error:', error));
  return pool;
}

export interface SqlExecutionLog {
  id: string;
  timestamp: string;
  operation: 'CONNECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'SELECT' | 'TRANSACTION';
  sql: string;
  parameters: unknown[];
  dialect: 'Microsoft SQL Server (T-SQL)';
  durationMs: number;
  rowsAffected: number;
  success: boolean;
  errorMessage?: string;
  dataReadback?: unknown;
  targetTable?: string;
  targetId?: string;
}

export const recentSqlLogs: SqlExecutionLog[] = [];

export function logSqlExecution(log: Omit<SqlExecutionLog, 'id' | 'timestamp'>): SqlExecutionLog {
  const fullLog: SqlExecutionLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...log,
  };
  recentSqlLogs.unshift(fullLog);
  if (recentSqlLogs.length > 50) recentSqlLogs.pop();
  return fullLog;
}

export type QueryParameters = Record<string, unknown>;
export type SqlExecutor = sql.ConnectionPool | sql.Transaction;

function requestFor(executor: SqlExecutor, parameters: QueryParameters) {
  const request = executor instanceof sql.Transaction ? new sql.Request(executor) : executor.request();
  for (const [name, value] of Object.entries(parameters)) {
    request.input(name, value === undefined ? null : value);
  }
  return request;
}

export async function query<T = Record<string, unknown>>(
  text: string,
  parameters: QueryParameters = {},
  executor?: SqlExecutor,
): Promise<T[]> {
  const target = executor || await getPool();
  const result = await requestFor(target, parameters).query<T>(text);
  return result.recordset || [];
}

export async function queryOne<T = Record<string, unknown>>(
  text: string,
  parameters: QueryParameters = {},
  executor?: SqlExecutor,
): Promise<T | undefined> {
  return (await query<T>(text, parameters, executor))[0];
}

export async function execute(
  text: string,
  parameters: QueryParameters = {},
  executor?: SqlExecutor,
): Promise<number> {
  const target = executor || await getPool();
  const result = await requestFor(target, parameters).query(text);
  return result.rowsAffected.reduce((sum, count) => sum + count, 0);
}

export async function withTransaction<T>(work: (transaction: sql.Transaction) => Promise<T>): Promise<T> {
  const transaction = new sql.Transaction(await getPool());
  await transaction.begin(sql.ISOLATION_LEVEL.READ_COMMITTED);
  try {
    const result = await work(transaction);
    await transaction.commit();
    return result;
  } catch (error) {
    try { await transaction.rollback(); } catch { /* transaction may already be rolled back */ }
    throw error;
  }
}

const schemaSql = `
IF OBJECT_ID('dbo.SUPPLIER', 'U') IS NULL
CREATE TABLE dbo.SUPPLIER (
  supplier_id VARCHAR(10) NOT NULL CONSTRAINT PK_SUPPLIER PRIMARY KEY,
  supplier_name NVARCHAR(100) NOT NULL,
  address NVARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL
);

IF OBJECT_ID('dbo.CATEGORY', 'U') IS NULL
CREATE TABLE dbo.CATEGORY (
  category_id VARCHAR(10) NOT NULL CONSTRAINT PK_CATEGORY PRIMARY KEY,
  category_name NVARCHAR(100) NOT NULL CONSTRAINT UQ_CATEGORY_NAME UNIQUE
);

IF OBJECT_ID('dbo.EMPLOYEE', 'U') IS NULL
CREATE TABLE dbo.EMPLOYEE (
  employee_id VARCHAR(10) NOT NULL CONSTRAINT PK_EMPLOYEE PRIMARY KEY,
  employee_name NVARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL
);

IF OBJECT_ID('dbo.PRODUCT', 'U') IS NULL
CREATE TABLE dbo.PRODUCT (
  product_id VARCHAR(10) NOT NULL CONSTRAINT PK_PRODUCT PRIMARY KEY,
  product_name NVARCHAR(100) NOT NULL,
  stock_qty INT NOT NULL CONSTRAINT DF_PRODUCT_STOCK DEFAULT 0 CONSTRAINT CK_PRODUCT_STOCK CHECK (stock_qty >= 0),
  unit_price DECIMAL(10,2) NOT NULL CONSTRAINT CK_PRODUCT_PRICE CHECK (unit_price >= 0),
  reorder_point INT NOT NULL CONSTRAINT DF_PRODUCT_REORDER DEFAULT 5 CONSTRAINT CK_PRODUCT_REORDER CHECK (reorder_point >= 0),
  supplier_id VARCHAR(10) NOT NULL CONSTRAINT FK_PRODUCT_SUPPLIER REFERENCES dbo.SUPPLIER(supplier_id),
  category_id VARCHAR(10) NOT NULL CONSTRAINT FK_PRODUCT_CATEGORY REFERENCES dbo.CATEGORY(category_id)
);

IF OBJECT_ID('dbo.PURCHASE_ORDER', 'U') IS NULL
CREATE TABLE dbo.PURCHASE_ORDER (
  purchase_id VARCHAR(20) NOT NULL CONSTRAINT PK_PURCHASE_ORDER PRIMARY KEY,
  purchase_date DATETIME2(0) NOT NULL,
  supplier_id VARCHAR(10) NOT NULL CONSTRAINT FK_PO_SUPPLIER REFERENCES dbo.SUPPLIER(supplier_id),
  employee_id VARCHAR(10) NOT NULL CONSTRAINT FK_PO_EMPLOYEE REFERENCES dbo.EMPLOYEE(employee_id),
  status VARCHAR(20) NOT NULL CONSTRAINT DF_PO_STATUS DEFAULT 'ORDERED' CONSTRAINT CK_PO_STATUS CHECK (status IN ('DRAFT','ORDERED','RECEIVED','CANCELLED'))
);

IF OBJECT_ID('dbo.PURCHASING', 'U') IS NULL
CREATE TABLE dbo.PURCHASING (
  product_id VARCHAR(10) NOT NULL CONSTRAINT FK_PURCHASING_PRODUCT REFERENCES dbo.PRODUCT(product_id),
  purchase_id VARCHAR(20) NOT NULL CONSTRAINT FK_PURCHASING_PO REFERENCES dbo.PURCHASE_ORDER(purchase_id) ON DELETE CASCADE,
  quantity_ordered INT NOT NULL CONSTRAINT CK_PURCHASING_QTY CHECK (quantity_ordered > 0),
  unit_cost DECIMAL(10,2) NOT NULL CONSTRAINT DF_PURCHASING_COST DEFAULT 0 CONSTRAINT CK_PURCHASING_COST CHECK (unit_cost >= 0),
  CONSTRAINT PK_PURCHASING PRIMARY KEY (product_id, purchase_id)
);

IF OBJECT_ID('dbo.DELIVERY_NOTE', 'U') IS NULL
CREATE TABLE dbo.DELIVERY_NOTE (
  delivery_no VARCHAR(20) NOT NULL CONSTRAINT PK_DELIVERY_NOTE PRIMARY KEY,
  delivery_date DATE NOT NULL,
  supplier_id VARCHAR(10) NOT NULL CONSTRAINT FK_DELIVERY_SUPPLIER REFERENCES dbo.SUPPLIER(supplier_id),
  purchase_id VARCHAR(20) NOT NULL CONSTRAINT UQ_DELIVERY_PO UNIQUE CONSTRAINT FK_DELIVERY_PO REFERENCES dbo.PURCHASE_ORDER(purchase_id),
  supplier_note_no NVARCHAR(50) NULL,
  received_at DATETIME2(0) NULL,
  received_by_employee_id VARCHAR(10) NULL CONSTRAINT FK_DELIVERY_EMPLOYEE REFERENCES dbo.EMPLOYEE(employee_id)
);

IF COL_LENGTH('dbo.PURCHASING', 'unit_cost') IS NULL
  ALTER TABLE dbo.PURCHASING ADD unit_cost DECIMAL(10,2) NOT NULL CONSTRAINT DF_PURCHASING_COST_UPGRADE DEFAULT 0;

IF COL_LENGTH('dbo.DELIVERY_NOTE', 'supplier_note_no') IS NULL
  ALTER TABLE dbo.DELIVERY_NOTE ADD supplier_note_no NVARCHAR(50) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='UX_DELIVERY_SUPPLIER_NOTE' AND object_id=OBJECT_ID('dbo.DELIVERY_NOTE'))
  CREATE UNIQUE INDEX UX_DELIVERY_SUPPLIER_NOTE
  ON dbo.DELIVERY_NOTE(supplier_id, supplier_note_no)
  WHERE supplier_note_no IS NOT NULL;

IF OBJECT_ID('dbo.SHIPPING', 'U') IS NULL
CREATE TABLE dbo.SHIPPING (
  delivery_no VARCHAR(20) NOT NULL CONSTRAINT FK_SHIPPING_DELIVERY REFERENCES dbo.DELIVERY_NOTE(delivery_no) ON DELETE CASCADE,
  product_id VARCHAR(10) NOT NULL CONSTRAINT FK_SHIPPING_PRODUCT REFERENCES dbo.PRODUCT(product_id),
  wholesale_unit_price DECIMAL(10,2) NOT NULL CONSTRAINT CK_SHIPPING_PRICE CHECK (wholesale_unit_price >= 0),
  CONSTRAINT PK_SHIPPING PRIMARY KEY (delivery_no, product_id)
);

IF OBJECT_ID('dbo.RECEIPT', 'U') IS NULL
CREATE TABLE dbo.RECEIPT (
  receipt_no VARCHAR(20) NOT NULL CONSTRAINT PK_RECEIPT PRIMARY KEY,
  receipt_date DATETIME2(0) NOT NULL,
  employee_id VARCHAR(10) NOT NULL CONSTRAINT FK_RECEIPT_EMPLOYEE REFERENCES dbo.EMPLOYEE(employee_id),
  payment_method VARCHAR(20) NOT NULL CONSTRAINT DF_RECEIPT_PAYMENT DEFAULT 'CASH' CONSTRAINT CK_RECEIPT_PAYMENT CHECK (payment_method IN ('CASH','TRANSFER'))
);

IF OBJECT_ID('dbo.SALES', 'U') IS NULL
CREATE TABLE dbo.SALES (
  receipt_no VARCHAR(20) NOT NULL CONSTRAINT FK_SALES_RECEIPT REFERENCES dbo.RECEIPT(receipt_no) ON DELETE CASCADE,
  product_id VARCHAR(10) NOT NULL CONSTRAINT FK_SALES_PRODUCT REFERENCES dbo.PRODUCT(product_id),
  quantity_sold INT NOT NULL CONSTRAINT CK_SALES_QTY CHECK (quantity_sold > 0),
  sale_unit_price DECIMAL(10,2) NOT NULL CONSTRAINT CK_SALES_PRICE CHECK (sale_unit_price >= 0),
  CONSTRAINT PK_SALES PRIMARY KEY (receipt_no, product_id)
);
`;

const viewSql = `
CREATE OR ALTER VIEW dbo.SALE AS
SELECT receipt_no AS sale_id, receipt_date AS sale_datetime, payment_method, employee_id
FROM dbo.RECEIPT;
`;

const saleItemViewSql = `
CREATE OR ALTER VIEW dbo.SALE_ITEM AS
SELECT receipt_no AS sale_id,
       ROW_NUMBER() OVER (PARTITION BY receipt_no ORDER BY product_id) AS line_no,
       product_id, quantity_sold AS quantity, sale_unit_price AS sale_price
FROM dbo.SALES;
`;

const purchaseItemViewSql = `
CREATE OR ALTER VIEW dbo.PURCHASE_ITEM AS
SELECT p.purchase_id,
       ROW_NUMBER() OVER (PARTITION BY p.purchase_id ORDER BY p.product_id) AS line_no,
       p.product_id, p.quantity_ordered AS quantity,
       COALESCE(s.wholesale_unit_price, p.unit_cost, CONVERT(decimal(10,2), 0)) AS cost_price
FROM dbo.PURCHASING p
LEFT JOIN dbo.DELIVERY_NOTE dn ON dn.purchase_id = p.purchase_id
LEFT JOIN dbo.SHIPPING s ON s.delivery_no = dn.delivery_no AND s.product_id = p.product_id;
`;

const seedTables = [
  'SUPPLIER', 'CATEGORY', 'EMPLOYEE', 'PRODUCT', 'PURCHASE_ORDER',
  'PURCHASING', 'DELIVERY_NOTE', 'SHIPPING', 'RECEIPT', 'SALES',
] as const;

async function seedIfEmpty() {
  const count = await queryOne<{ count: number }>('SELECT COUNT(*) AS count FROM dbo.SUPPLIER');
  if (Number(count?.count || 0) > 0) return;

  await withTransaction(async (transaction) => {
    for (const table of seedTables) {
      for (const row of seedData[table]) {
        const columns = Object.keys(row);
        const columnSql = columns.map((column) => `[${column}]`).join(', ');
        const valueSql = columns.map((column) => `@${column}`).join(', ');
        await execute(`INSERT INTO dbo.[${table}] (${columnSql}) VALUES (${valueSql})`, row, transaction);
      }
    }
  });
}

export async function initializeDatabase() {
  const masterPool = await new sql.ConnectionPool(connectionConfig('master')).connect();
  try {
    await masterPool.request()
      .input('databaseName', databaseName)
      .query(`IF DB_ID(@databaseName) IS NULL EXEC('CREATE DATABASE [${databaseName}]')`);
  } finally {
    await masterPool.close();
  }

  const connectedPool = await getPool();
  await connectedPool.request().batch(schemaSql);
  await connectedPool.request().batch(viewSql);
  await connectedPool.request().batch(saleItemViewSql);
  await connectedPool.request().batch(purchaseItemViewSql);
  await seedIfEmpty();
}

export async function resetDatabase() {
  await withTransaction(async (transaction) => {
    for (const table of [...seedTables].reverse()) {
      await execute(`DELETE FROM dbo.[${table}]`, {}, transaction);
    }
  });
  await seedIfEmpty();
}

export function databaseInfo() {
  return {
    name: databaseName,
    server: databaseServer,
    authentication: useWindowsAuthentication ? 'Windows Authentication' : 'SQL Server Authentication',
  };
}
