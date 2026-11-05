import React, { useState } from 'react';
import { X, HardDrive, Copy, Check, ShieldAlert, Server, Code } from 'lucide-react';

interface MssqlMigrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MssqlMigrationModal: React.FC<MssqlMigrationModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'status' | 'ddl' | 'express'>('status');
  const [copied, setCopied] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const tsqlSchema = `-- ========================================================
-- CS430 Database Management Systems - Term Project 1/2569
-- Snack Shop Management System (SnackShopDB)
-- Dialect: Microsoft SQL Server (T-SQL) DDL Specification
-- ========================================================

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'SnackShopDB')
BEGIN
    CREATE DATABASE SnackShopDB;
END
GO

USE SnackShopDB;
GO

-- 1. SUPPLIER TABLE
IF OBJECT_ID('dbo.DELIVERY_NOTE', 'U') IS NOT NULL DROP TABLE dbo.DELIVERY_NOTE;
IF OBJECT_ID('dbo.PURCHASE_ITEM', 'U') IS NOT NULL DROP TABLE dbo.PURCHASE_ITEM;
IF OBJECT_ID('dbo.PURCHASE_ORDER', 'U') IS NOT NULL DROP TABLE dbo.PURCHASE_ORDER;
IF OBJECT_ID('dbo.SALE_ITEM', 'U') IS NOT NULL DROP TABLE dbo.SALE_ITEM;
IF OBJECT_ID('dbo.SALE', 'U') IS NOT NULL DROP TABLE dbo.SALE;
IF OBJECT_ID('dbo.PRODUCT', 'U') IS NOT NULL DROP TABLE dbo.PRODUCT;
IF OBJECT_ID('dbo.EMPLOYEE', 'U') IS NOT NULL DROP TABLE dbo.EMPLOYEE;
IF OBJECT_ID('dbo.CATEGORY', 'U') IS NOT NULL DROP TABLE dbo.CATEGORY;
IF OBJECT_ID('dbo.SUPPLIER', 'U') IS NOT NULL DROP TABLE dbo.SUPPLIER;
GO

CREATE TABLE dbo.SUPPLIER (
    supplier_id VARCHAR(10) NOT NULL PRIMARY KEY,
    supplier_name NVARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address NVARCHAR(255) NOT NULL
);
GO

-- 2. CATEGORY TABLE
CREATE TABLE dbo.CATEGORY (
    category_id VARCHAR(10) NOT NULL PRIMARY KEY,
    category_name NVARCHAR(50) NOT NULL UNIQUE
);
GO

-- 3. PRODUCT TABLE
CREATE TABLE dbo.PRODUCT (
    product_id VARCHAR(10) NOT NULL PRIMARY KEY,
    product_name NVARCHAR(100) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
    stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    reorder_point INT NOT NULL DEFAULT 5 CHECK (reorder_point >= 0),
    supplier_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.SUPPLIER(supplier_id),
    category_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.CATEGORY(category_id)
);
GO

-- 4. EMPLOYEE TABLE
CREATE TABLE dbo.EMPLOYEE (
    employee_id VARCHAR(10) NOT NULL PRIMARY KEY,
    employee_name NVARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL
);
GO

-- 5. PURCHASE_ORDER TABLE
CREATE TABLE dbo.PURCHASE_ORDER (
    purchase_id VARCHAR(20) NOT NULL PRIMARY KEY,
    purchase_date DATETIME2 NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('DRAFT', 'ORDERED', 'RECEIVED', 'CANCELLED')),
    supplier_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.SUPPLIER(supplier_id),
    employee_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.EMPLOYEE(employee_id)
);
GO

-- 6. PURCHASE_ITEM TABLE (Composite PK)
CREATE TABLE dbo.PURCHASE_ITEM (
    purchase_id VARCHAR(20) NOT NULL FOREIGN KEY REFERENCES dbo.PURCHASE_ORDER(purchase_id) ON DELETE CASCADE,
    line_no INT NOT NULL,
    product_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.PRODUCT(product_id),
    quantity INT NOT NULL CHECK (quantity > 0),
    cost_price DECIMAL(10, 2) NOT NULL CHECK (cost_price >= 0),
    CONSTRAINT PK_PURCHASE_ITEM PRIMARY KEY (purchase_id, line_no),
    CONSTRAINT UQ_PURCHASE_ITEM UNIQUE (purchase_id, product_id)
);
GO

-- 7. DELIVERY_NOTE TABLE (1:1 with Purchase Order)
CREATE TABLE dbo.DELIVERY_NOTE (
    delivery_id VARCHAR(20) NOT NULL PRIMARY KEY,
    purchase_id VARCHAR(20) NOT NULL UNIQUE FOREIGN KEY REFERENCES dbo.PURCHASE_ORDER(purchase_id),
    supplier_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.SUPPLIER(supplier_id),
    supplier_note_no NVARCHAR(50) NOT NULL,
    delivery_date DATE NOT NULL,
    received_at DATETIME2 NOT NULL,
    received_by_employee_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.EMPLOYEE(employee_id),
    CONSTRAINT UQ_SUPPLIER_DELIVERY UNIQUE (supplier_id, supplier_note_no)
);
GO

-- 8. SALE TABLE
CREATE TABLE dbo.SALE (
    sale_id VARCHAR(20) NOT NULL PRIMARY KEY,
    sale_datetime DATETIME2 NOT NULL,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('CASH', 'TRANSFER')),
    employee_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.EMPLOYEE(employee_id)
);
GO

-- 9. SALE_ITEM TABLE (Composite PK)
CREATE TABLE dbo.SALE_ITEM (
    sale_id VARCHAR(20) NOT NULL FOREIGN KEY REFERENCES dbo.SALE(sale_id) ON DELETE CASCADE,
    line_no INT NOT NULL,
    product_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES dbo.PRODUCT(product_id),
    quantity INT NOT NULL CHECK (quantity > 0),
    sale_price DECIMAL(10, 2) NOT NULL CHECK (sale_price >= 0),
    CONSTRAINT PK_SALE_ITEM PRIMARY KEY (sale_id, line_no),
    CONSTRAINT UQ_SALE_ITEM UNIQUE (sale_id, product_id)
);
GO`;

  const expressBackendCode = `// Express Backend for Microsoft SQL Server using 'mssql' package
import express from 'express';
import sql from 'mssql';
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cors());

// Connection pool configuration (Using Azure SQL or Local MSSQL)
const sqlConfig = {
  user: process.env.MSSQL_USER || 'sa',
  password: process.env.MSSQL_PASSWORD,
  server: process.env.MSSQL_SERVER || 'localhost',
  database: 'SnackShopDB',
  options: {
    encrypt: true, // For Azure SQL
    trustServerCertificate: true // Change to false for production
  }
};

const poolPromise = new sql.ConnectionPool(sqlConfig)
  .connect()
  .then(pool => {
    console.log('Connected to Microsoft SQL Server');
    return pool;
  });

// GET /api/health
app.get('/api/health', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT 1 as is_alive, GETDATE() as current_time');
    res.json({
      status: 'ok',
      engine: 'Microsoft SQL Server (T-SQL)',
      database: 'SnackShopDB',
      data: result.recordset[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Atomic Checkout Transaction in T-SQL
app.post('/api/sales', async (req, res) => {
  const { employee_id, payment_method, items } = req.body;
  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();
    const request = new sql.Request(transaction);

    const saleId = 'SAL-' + Date.now();
    await request
      .input('sale_id', sql.VarChar(20), saleId)
      .input('payment_method', sql.VarChar(20), payment_method)
      .input('employee_id', sql.VarChar(10), employee_id)
      .query('INSERT INTO dbo.SALE (sale_id, sale_datetime, payment_method, employee_id) VALUES (@sale_id, SYSDATETIME(), @payment_method, @employee_id)');

    let line = 1;
    for (const item of items) {
      const itemReq = new sql.Request(transaction);
      // Deduct stock conditionally ensuring available stock >= quantity
      const updateResult = await itemReq
        .input('qty', sql.Int, item.quantity)
        .input('prod_id', sql.VarChar(10), item.product_id)
        .query('UPDATE dbo.PRODUCT SET stock_qty = stock_qty - @qty WHERE product_id = @prod_id AND stock_qty >= @qty');

      if (updateResult.rowsAffected[0] === 0) {
        throw new Error('Insufficient stock for product ' + item.product_id);
      }

      await itemReq
        .input('sale_id', sql.VarChar(20), saleId)
        .input('line_no', sql.Int, line++)
        .input('prod_id', sql.VarChar(10), item.product_id)
        .input('qty', sql.Int, item.quantity)
        .query('INSERT INTO dbo.SALE_ITEM (sale_id, line_no, product_id, quantity, sale_price) SELECT @sale_id, @line_no, product_id, @qty, unit_price FROM dbo.PRODUCT WHERE product_id = @prod_id');
    }

    await transaction.commit();
    res.status(201).json({ success: true, sale_id: saleId });
  } catch (err) {
    await transaction.rollback();
    res.status(400).json({ error: err.message });
  }
});

app.listen(8080, () => console.log('MSSQL Adapter API running on port 8080'));`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-3xl bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800 text-xs max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-[#007AFF]">
              <HardDrive className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                Microsoft SQL Server Architecture & Migration Path (Mode B)
              </h3>
              <p className="text-[11px] text-neutral-500">
                สถาปัตยกรรมเชื่อมต่อภายนอกผ่าน Node.js HTTPS API ตามกฎ Two Honest Modes ของระบบ
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 my-3 shrink-0">
          <button
            onClick={() => setActiveTab('status')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'status' ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs' : 'text-neutral-500'
            }`}
          >
            สถานะและสถาปัตยกรรม (Architecture)
          </button>
          <button
            onClick={() => setActiveTab('ddl')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'ddl' ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs' : 'text-neutral-500'
            }`}
          >
            T-SQL Schema Script (สำหรับ SSMS)
          </button>
          <button
            onClick={() => setActiveTab('express')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'express' ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs' : 'text-neutral-500'
            }`}
          >
            Node.js Express Adapter Source Code
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto space-y-3">
          {activeTab === 'status' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold">สถานะความจริงใจทางวิชาการ (Two Honest Modes Rule #2):</div>
                  <p className="leading-relaxed">
                    ปัจจุบันระบบกำลังรันด้วย <strong>SQLite / Cloudflare D1 Relational Engine</strong> บนเซิร์ฟเวอร์จริง เนื่องจากเบราว์เซอร์และ Sites Sandbox ไม่มีสิทธิ์เปิด Raw TCP Socket (Port 1433) ไปยัง Microsoft SQL Server โดยตรง ระบบจึง <strong>ไม่แอบอ้างว่าเชื่อมต่อ SQL Server สำเร็จ</strong> จนกว่าจะมีการตั้งค่า External Node.js API Adapter
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 space-y-2 text-xs">
                <div className="font-semibold text-neutral-900 dark:text-white">
                  สถาปัตยกรรมการต่อยอดสู่ Production (Clean Adapter Pattern):
                </div>
                <div className="font-mono text-[11px] p-3 rounded-lg bg-neutral-900 text-emerald-400">
                  React SPA (ChatGPT Sites) ──[HTTPS JSON]──&gt; External Express API ──[TCP 1433]──&gt; Azure SQL / MS SQL Server
                </div>
                <p className="text-neutral-500 text-[11px] leading-relaxed">
                  Frontend ใช้ <code>apiClient.ts</code> ซึ่งเป็น Service Interface ที่ออกแบบมาให้สลับ URL ไปยัง External Express API ได้ทันทีโดยไม่ต้องแก้โค้ด UI ใดๆ เลย
                </p>
              </div>
            </div>
          )}

          {activeTab === 'ddl' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                  สคริปต์สร้างฐานข้อมูล 9 ตารางบน SQL Server Management Studio (SSMS):
                </span>
                <button
                  onClick={() => handleCopy(tsqlSchema, 'ddl')}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-xs"
                >
                  {copied === 'ddl' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>คัดลอก T-SQL</span>
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-neutral-900 text-sky-300 font-mono text-[11px] overflow-x-auto max-h-[400px] leading-relaxed">
                {tsqlSchema}
              </pre>
            </div>
          )}

          {activeTab === 'express' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                  ซอร์สโค้ด Express + mssql Connection Pooling พร้อม Transaction:
                </span>
                <button
                  onClick={() => handleCopy(expressBackendCode, 'express')}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-xs"
                >
                  {copied === 'express' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>คัดลอก Express Code</span>
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-neutral-900 text-neutral-200 font-mono text-[11px] overflow-x-auto max-h-[400px] leading-relaxed">
                {expressBackendCode}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold text-xs"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
