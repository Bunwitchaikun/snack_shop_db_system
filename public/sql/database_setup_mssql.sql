-- ============================================================================
-- CS430 Database Management Systems - Bangkok University (Semester 1/2569)
-- Project: Snack Shop Sales and Inventory Management System (ระบบจัดการร้านขายขนมและเครื่องดื่ม)
-- Instructor: อาจารย์ SUKIT KUCHAISIT
-- Target Engine: Microsoft SQL Server 2019 / 2022 (T-SQL Dialect)
-- Tool: SQL Server Management Studio (SSMS 19 / 20)
-- ============================================================================

-- 1. สร้างฐานข้อมูล SnackShopDB
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'SnackShopDB')
BEGIN
    CREATE DATABASE SnackShopDB;
END;
GO

USE SnackShopDB;
GO

-- 2. ลบตารางเดิมตามลำดับ Referential Integrity (Child tables first)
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
GO

-- ============================================================================
-- สร้าง 10 ตารางตามมาตรฐาน Peter Chen Conceptual ER และ Relational Schema (CS430)
-- ============================================================================

-- 1. SUPPLIER (บริษัทขายส่ง)
CREATE TABLE SUPPLIER (
    supplier_id VARCHAR(10) NOT NULL CONSTRAINT PK_SUPPLIER PRIMARY KEY,
    supplier_name NVARCHAR(100) NOT NULL,
    address NVARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL
);
GO

-- 2. CATEGORY (ประเภทสินค้า)
CREATE TABLE CATEGORY (
    category_id VARCHAR(10) NOT NULL CONSTRAINT PK_CATEGORY PRIMARY KEY,
    category_name NVARCHAR(50) NOT NULL CONSTRAINT UQ_CATEGORY_name UNIQUE
);
GO

-- 3. PRODUCT (สินค้า)
CREATE TABLE PRODUCT (
    product_id VARCHAR(10) NOT NULL CONSTRAINT PK_PRODUCT PRIMARY KEY,
    product_name NVARCHAR(100) NOT NULL,
    stock_qty INT NOT NULL CONSTRAINT DF_PRODUCT_stock DEFAULT (0) CONSTRAINT CK_PRODUCT_stock CHECK (stock_qty >= 0),
    unit_price DECIMAL(10,2) NOT NULL CONSTRAINT CK_PRODUCT_price CHECK (unit_price >= 0),
    reorder_point INT NOT NULL CONSTRAINT DF_PRODUCT_reorder DEFAULT (5) CONSTRAINT CK_PRODUCT_reorder CHECK (reorder_point >= 0),
    supplier_id VARCHAR(10) NOT NULL CONSTRAINT FK_PRODUCT_SUPPLIER FOREIGN KEY REFERENCES SUPPLIER(supplier_id),
    category_id VARCHAR(10) NOT NULL CONSTRAINT FK_PRODUCT_CATEGORY FOREIGN KEY REFERENCES CATEGORY(category_id)
);
GO

-- 4. EMPLOYEE (พนักงาน)
CREATE TABLE EMPLOYEE (
    employee_id VARCHAR(10) NOT NULL CONSTRAINT PK_EMPLOYEE PRIMARY KEY,
    employee_name NVARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL
);
GO

-- 5. PURCHASE_ORDER (ใบสั่งซื้อสินค้า)
CREATE TABLE PURCHASE_ORDER (
    purchase_id VARCHAR(20) NOT NULL CONSTRAINT PK_PURCHASE_ORDER PRIMARY KEY,
    purchase_date DATETIME2 NOT NULL CONSTRAINT DF_PO_date DEFAULT (SYSDATETIME()),
    supplier_id VARCHAR(10) NOT NULL CONSTRAINT FK_PO_SUPPLIER FOREIGN KEY REFERENCES SUPPLIER(supplier_id),
    employee_id VARCHAR(10) NOT NULL CONSTRAINT FK_PO_EMPLOYEE FOREIGN KEY REFERENCES EMPLOYEE(employee_id),
    status VARCHAR(20) NOT NULL CONSTRAINT DF_PO_status DEFAULT ('ORDERED') CONSTRAINT CK_PO_status CHECK (status IN ('DRAFT', 'ORDERED', 'RECEIVED', 'CANCELLED'))
);
GO

-- 6. PURCHASING (การจัดซื้อ) - Composite Entity (M:N PRODUCT & PURCHASE_ORDER)
CREATE TABLE PURCHASING (
    product_id VARCHAR(10) NOT NULL CONSTRAINT FK_PURCHASING_PRODUCT FOREIGN KEY REFERENCES PRODUCT(product_id),
    purchase_id VARCHAR(20) NOT NULL CONSTRAINT FK_PURCHASING_PO FOREIGN KEY REFERENCES PURCHASE_ORDER(purchase_id) ON DELETE CASCADE,
    quantity_ordered INT NOT NULL CONSTRAINT CK_PURCHASING_qty CHECK (quantity_ordered > 0),
    CONSTRAINT PK_PURCHASING PRIMARY KEY (product_id, purchase_id)
);
GO

-- 7. DELIVERY_NOTE (ใบส่งสินค้า)
CREATE TABLE DELIVERY_NOTE (
    delivery_no VARCHAR(20) NOT NULL CONSTRAINT PK_DELIVERY_NOTE PRIMARY KEY,
    delivery_date DATE NOT NULL,
    supplier_id VARCHAR(10) NOT NULL CONSTRAINT FK_DELIVERY_SUPPLIER FOREIGN KEY REFERENCES SUPPLIER(supplier_id),
    purchase_id VARCHAR(20) NOT NULL CONSTRAINT UQ_DELIVERY_PO UNIQUE CONSTRAINT FK_DELIVERY_PO FOREIGN KEY REFERENCES PURCHASE_ORDER(purchase_id),
    received_at DATETIME2 NULL,
    received_by_employee_id VARCHAR(10) NULL CONSTRAINT FK_DELIVERY_EMPLOYEE FOREIGN KEY REFERENCES EMPLOYEE(employee_id)
);
GO

-- 8. SHIPPING (การส่ง) - Composite Entity (M:N DELIVERY_NOTE & PRODUCT)
CREATE TABLE SHIPPING (
    delivery_no VARCHAR(20) NOT NULL CONSTRAINT FK_SHIPPING_DELIVERY FOREIGN KEY REFERENCES DELIVERY_NOTE(delivery_no) ON DELETE CASCADE,
    product_id VARCHAR(10) NOT NULL CONSTRAINT FK_SHIPPING_PRODUCT FOREIGN KEY REFERENCES PRODUCT(product_id),
    wholesale_unit_price DECIMAL(10,2) NOT NULL CONSTRAINT CK_SHIPPING_price CHECK (wholesale_unit_price >= 0),
    CONSTRAINT PK_SHIPPING PRIMARY KEY (delivery_no, product_id)
);
GO

-- 9. RECEIPT (ใบเสร็จรับเงิน)
CREATE TABLE RECEIPT (
    receipt_no VARCHAR(20) NOT NULL CONSTRAINT PK_RECEIPT PRIMARY KEY,
    receipt_date DATETIME2 NOT NULL CONSTRAINT DF_RECEIPT_date DEFAULT (SYSDATETIME()),
    employee_id VARCHAR(10) NOT NULL CONSTRAINT FK_RECEIPT_EMPLOYEE FOREIGN KEY REFERENCES EMPLOYEE(employee_id),
    payment_method VARCHAR(20) NOT NULL CONSTRAINT DF_RECEIPT_payment DEFAULT ('CASH') CONSTRAINT CK_RECEIPT_payment CHECK (payment_method IN ('CASH', 'TRANSFER'))
);
GO

-- 10. SALES (การขาย) - Composite Entity (M:N RECEIPT & PRODUCT)
CREATE TABLE SALES (
    receipt_no VARCHAR(20) NOT NULL CONSTRAINT FK_SALES_RECEIPT FOREIGN KEY REFERENCES RECEIPT(receipt_no) ON DELETE CASCADE,
    product_id VARCHAR(10) NOT NULL CONSTRAINT FK_SALES_PRODUCT FOREIGN KEY REFERENCES PRODUCT(product_id),
    quantity_sold INT NOT NULL CONSTRAINT CK_SALES_qty CHECK (quantity_sold > 0),
    sale_unit_price DECIMAL(10,2) NOT NULL CONSTRAINT CK_SALES_price CHECK (sale_unit_price >= 0),
    CONSTRAINT PK_SALES PRIMARY KEY (receipt_no, product_id)
);
GO

-- สร้าง Views สำหรับรองรับการสืบค้นข้อมูลรายงาน
CREATE OR ALTER VIEW vw_LowStockAlert AS
SELECT 
    p.product_id,
    p.product_name,
    p.stock_qty,
    p.reorder_point,
    p.unit_price,
    c.category_name,
    s.supplier_name,
    s.phone AS supplier_phone
FROM PRODUCT p
INNER JOIN CATEGORY c ON p.category_id = c.category_id
INNER JOIN SUPPLIER s ON p.supplier_id = s.supplier_id
WHERE p.stock_qty <= p.reorder_point;
GO

PRINT '=== SnackShopDB Database and all 10 Tables Created Successfully ===';
GO
