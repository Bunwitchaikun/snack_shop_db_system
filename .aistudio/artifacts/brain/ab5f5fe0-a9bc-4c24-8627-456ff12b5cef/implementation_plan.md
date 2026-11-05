# แผนการเชื่อมต่อ Microsoft SQL Server (SSMS) และระบบสาธิต 2 จอ (Dual-Screen Live Presentation)
**วิชา CS430 Database Management Systems — ภาคเรียนที่ 1/2569 มหาวิทยาลัยกรุงเทพ**  
**อาจารย์ผู้สอน: อาจารย์ SUKIT KUCHAISIT**

---

## 1. บทสรุปแนวทางการนำเสนอ (Executive Summary)

เพื่อให้อาจารย์เห็นการทำงานที่สัมพันธ์กันระหว่าง **Frontend (ระบบร้านสแน็คช็อป)** และ **Database (SQL Server / SSMS)** อย่างชัดเจนที่สุดตามเกณฑ์การให้คะแนน:
1. **การนำเสนอจริง (Primary Recommendation)**: พกเครื่องโน้ตบุ๊กไปรันแบบ **Local** โดยติดตั้ง **Microsoft SQL Server Developer/Express** และเปิดโปรแกรม **SQL Server Management Studio (SSMS)** แบ่งจอซ้าย-ขวา 
   - **จอซ้าย**: เว็บแอปพลิเคชัน (ระบบ POS, จัดการสต็อก, เมนูการทดสอบ DBMS 5 Operations)
   - **จอขวา**: โปรแกรม SSMS รันคำสั่ง `SELECT * FROM dbo.PRODUCT` หรือ `SELECT * FROM dbo.SALES` เพื่อให้อาจารย์เห็นการเปลี่ยนแปลงของระเบียนในตารางทันทีหลังกดปุ่ม
2. **ระบบสาธิต 2 จอในตัวเว็บ (Built-in Dual-Screen Live Demo Mode)**:
   - พัฒนาหน้าจอพิเศษในเว็บชื่อ **"โหมดนำเสนอ 2 จอ (Dual-Screen Presentation Mode)"**
   - **ฝั่งซ้าย**: หน้าปฏิบัติการ (POS ขายสินค้า, เพิ่ม/แก้ไขสินค้า, ทำรายการสั่งซื้อ)
   - **ฝั่งขวา**: จำลองหน้าต่างโปรแกรม SSMS แบบเสมือนจริง (มี Object Explorer, Query Editor, T-SQL Live Log, และตารางผลลัพธ์ Data Diff) ซึ่งทำงานแบบเรียลไทม์ผ่าน Event-driven Architecture แม้จะเปิดบนเครื่องโปรเจกเตอร์หรือแท็บเล็ตที่ไม่มี SSMS ก็สามารถสาธิตให้อาจารย์ดูได้ 100%

---

## 2. ขั้นตอนการตั้งค่าเครื่อง Local สำหรับเชื่อมต่อ MS SQL Server จริง

### ขั้นที่ 1: ติดตั้งซอฟต์แวร์บนโน้ตบุ๊ก (Windows)
1. **SQL Server 2022 Developer Edition** (ดาวน์โหลดฟรีจากเว็บไซต์ Microsoft):
   - เลือกลักษณะการติดตั้งแบบ **Basic** หรือ **Custom**
   - ตั้งรหัสผ่านของ System Administrator (`sa`) เช่น `P@ssw0rd2026!`
   - เปิดโหมดการยืนยันตัวตนแบบ **Mixed Mode Authentication** (SQL Server and Windows Authentication)
2. **SQL Server Management Studio (SSMS 20)**:
   - ติดตั้งเพื่อใช้เปิดหน้าต่างดู Object Explorer และรัน Query ควบคู่

### ขั้นที่ 2: เปิดพอร์ต TCP/IP 1433 ใน SQL Server Configuration Manager
1. เปิดโปรแกรม **SQL Server Configuration Manager**
2. ไปที่ **SQL Server Network Configuration** &rarr; **Protocols for MSSQLSERVER** (หรือ SQLEXPRESS)
3. ดับเบิลคลิก **TCP/IP** &rarr; เปลี่ยนสถานะเป็น **Enabled: Yes**
4. ไปที่แท็บ **IP Addresses** &rarr; เลื่อนลงมาที่หมวด **IPAll** &rarr; ตั้งค่า **TCP Port = 1433**
5. รีสตาร์ตเซอร์วิส **SQL Server** ในหน้า Services

### ขั้นที่ 3: รันสคริปต์สร้างฐานข้อมูล 10 ตารางใน SSMS
เปิด SSMS ทำการ Login ด้วย `sa` และรันไฟล์สคริปต์ `database_setup_mssql.sql` (ที่จะเตรียมให้ในโปรเจกต์):
```sql
-- สร้างฐานข้อมูล SnackShopDB
CREATE DATABASE SnackShopDB;
GO
USE SnackShopDB;
GO

-- 1. SUPPLIER (บริษัทขายส่ง)
CREATE TABLE SUPPLIER (
    supplier_id VARCHAR(10) PRIMARY KEY,
    supplier_name NVARCHAR(100) NOT NULL,
    address NVARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL
);

-- 2. CATEGORY (ประเภทสินค้า)
CREATE TABLE CATEGORY (
    category_id VARCHAR(10) PRIMARY KEY,
    category_name NVARCHAR(50) NOT NULL UNIQUE
);

-- 3. PRODUCT (สินค้า)
CREATE TABLE PRODUCT (
    product_id VARCHAR(10) PRIMARY KEY,
    product_name NVARCHAR(100) NOT NULL,
    stock_qty INT NOT NULL DEFAULT 0 CHECK(stock_qty >= 0),
    unit_price DECIMAL(10,2) NOT NULL CHECK(unit_price >= 0),
    reorder_point INT NOT NULL DEFAULT 5 CHECK(reorder_point >= 0),
    supplier_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES SUPPLIER(supplier_id),
    category_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES CATEGORY(category_id)
);

-- 4. EMPLOYEE (พนักงาน)
CREATE TABLE EMPLOYEE (
    employee_id VARCHAR(10) PRIMARY KEY,
    employee_name NVARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL
);

-- 5. PURCHASE_ORDER (ใบสั่งซื้อสินค้า)
CREATE TABLE PURCHASE_ORDER (
    purchase_id VARCHAR(20) PRIMARY KEY,
    purchase_date DATETIME2 NOT NULL,
    supplier_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES SUPPLIER(supplier_id),
    employee_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES EMPLOYEE(employee_id),
    status VARCHAR(20) NOT NULL DEFAULT 'ORDERED' CHECK(status IN ('DRAFT', 'ORDERED', 'RECEIVED', 'CANCELLED'))
);

-- 6. PURCHASING (การจัดซื้อ) - Composite Entity
CREATE TABLE PURCHASING (
    product_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES PRODUCT(product_id),
    purchase_id VARCHAR(20) NOT NULL FOREIGN KEY REFERENCES PURCHASE_ORDER(purchase_id) ON DELETE CASCADE,
    quantity_ordered INT NOT NULL CHECK(quantity_ordered > 0),
    PRIMARY KEY (product_id, purchase_id)
);

-- 7. DELIVERY_NOTE (ใบส่งสินค้า)
CREATE TABLE DELIVERY_NOTE (
    delivery_no VARCHAR(20) PRIMARY KEY,
    delivery_date DATE NOT NULL,
    supplier_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES SUPPLIER(supplier_id),
    purchase_id VARCHAR(20) NOT NULL UNIQUE FOREIGN KEY REFERENCES PURCHASE_ORDER(purchase_id),
    received_at DATETIME2 NULL,
    received_by_employee_id VARCHAR(10) NULL FOREIGN KEY REFERENCES EMPLOYEE(employee_id)
);

-- 8. SHIPPING (การส่ง) - Composite Entity
CREATE TABLE SHIPPING (
    delivery_no VARCHAR(20) NOT NULL FOREIGN KEY REFERENCES DELIVERY_NOTE(delivery_no) ON DELETE CASCADE,
    product_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES PRODUCT(product_id),
    wholesale_unit_price DECIMAL(10,2) NOT NULL CHECK(wholesale_unit_price >= 0),
    PRIMARY KEY (delivery_no, product_id)
);

-- 9. RECEIPT (ใบเสร็จรับเงิน)
CREATE TABLE RECEIPT (
    receipt_no VARCHAR(20) PRIMARY KEY,
    receipt_date DATETIME2 NOT NULL,
    employee_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES EMPLOYEE(employee_id),
    payment_method VARCHAR(20) NOT NULL DEFAULT 'CASH' CHECK(payment_method IN ('CASH', 'TRANSFER'))
);

-- 10. SALES (การขาย) - Composite Entity
CREATE TABLE SALES (
    receipt_no VARCHAR(20) NOT NULL FOREIGN KEY REFERENCES RECEIPT(receipt_no) ON DELETE CASCADE,
    product_id VARCHAR(10) NOT NULL FOREIGN KEY REFERENCES PRODUCT(product_id),
    quantity_sold INT NOT NULL CHECK(quantity_sold > 0),
    sale_unit_price DECIMAL(10,2) NOT NULL CHECK(sale_unit_price >= 0),
    PRIMARY KEY (receipt_no, product_id)
);
GO
```

---

## 3. สถาปัตยกรรมระบบสาธิตในเว็บแอป (Dual-Screen Presentation Studio)

เราจะสร้างหน้าจอใหม่ในเว็บแอปพลิเคชันชื่อ **`DualPresentationView.tsx`** ซึ่งประกอบด้วย:

```
+---------------------------------------------+----------------------------------------------+
| [ฝั่งซ้าย: Retail Client & Lab Controller]  | [ฝั่งขวา: SSMS 20.x Interactive Studio]      |
|---------------------------------------------+----------------------------------------------+
| 1. POS Terminal (เลือกสินค้า / ตัดสต็อก)       | 1. Object Explorer Tree (SnackShopDB Tables) |
| 2. DBMS 5 Operations Control Panel:         | 2. T-SQL Query Editor (แสดงคำสั่ง SQL สด)    |
|    - [CONNECT] Health Check                 |    - มี Syntax Highlighting แบบ T-SQL        |
|    - [INSERT] เพิ่มสินค้า PRD-XXX            |    - แสดงพารามิเตอร์ Parameterized Query     |
|    - [UPDATE] เปลี่ยนราคาสินค้า                | 3. Execution Messages & Audit Telemetry:     |
|    - [DELETE] ทดสอบ Referential Integrity   |    - Rows affected, Duration ms, Status      |
|    - [SELECT] JOIN 3 ตาราง                  | 4. Live Table Data Grid (Before vs After)    |
|    - [TRANSACTION] สั่งซื้อและรับสินค้า       |    - ไฮไลต์เซลล์ที่มีการเปลี่ยนแปลงแบบทันที   |
+---------------------------------------------+----------------------------------------------+
```

### คุณสมบัติพิเศษของฝั่ง SSMS Studio:
1. **Interactive Object Explorer**: มีโฟลเดอร์ `Databases` &rarr; `SnackShopDB` &rarr; `Tables` (มีครบ 10 ตารางตามสคีมา) สามารถคลิกเพื่อดู Columns, Keys (PK/FK), Constraints ได้เหมือนโปรแกรม SSMS จริง
2. **Real-time Query Output**: เมื่อผู้ใช้ทำรายการที่ฝั่งซ้าย ฝั่งขวาจะพิมพ์คำสั่ง T-SQL ออกมาในแท็บ `Query1.sql` ทันที พร้อมปุ่ม `Execute (F5)` ให้กดรันซ้ำได้
3. **Data Diff Highlighting**: เมื่อข้อมูลในตารางเปลี่ยน (เช่น `stock_qty` ลดลงจาก 48 เหลือ 46 หลังขายเลย์) ตารางในแท็บ Results จะกระพริบไฮไลต์สีเขียว/เหลืองให้อาจารย์เห็นว่าระเบียนเปลี่ยนไปอย่างไร

---

## 4. แผนการจัดเตรียมและลำดับการนำเสนอต่ออาจารย์ Sukit Kuchaisit

| ลำดับ | การทดสอบที่ต้องแสดง | สิ่งที่ทำที่ฝั่งซ้าย (Frontend) | ผลลัพธ์ที่อาจารย์จะเห็นที่ฝั่งขวา (Database / SSMS) | คำอธิบายเชิงวิชาการ (CS430 Rubric) |
|---|---|---|---|---|
| **1** | **CONNECT & Integrity** | กดปุ่ม **Connect DB** | ส่งคำสั่ง `SELECT 1; PRAGMA foreign_keys = ON;` แสดงสถานะ Connected | ยืนยันการเชื่อมต่อ Relational Engine และเปิด Foreign Key Constraint Enforcement |
| **2** | **INSERT Operation** | เพิ่มสินค้าใหม่ เช่น `PRD-015` | แสดงคำสั่ง `INSERT INTO PRODUCT (...) VALUES (...)` แถวใหม่ปรากฏในตาราง | แสดงการใช้ Parameterized Query ป้องกัน SQL Injection และตรวจสอบ CHECK constraint |
| **3** | **UPDATE Operation** | ปรับราคาเลย์จาก ฿25 เป็น ฿28 | แสดงคำสั่ง `UPDATE PRODUCT SET unit_price = 28 WHERE product_id = 'PRD-001'` | ยืนยันว่าระเบียนเป้าหมายถูกแก้ไขและแสดง `Rows affected: 1` |
| **4** | **DELETE & FK Protect** | สั่งลบสินค้า `PRD-001` ที่มีประวัติขาย | DBMS ตอบกลับ `FOREIGN KEY constraint failed` (ไม่ยอมให้ลบ) | อธิบายเรื่อง **Referential Integrity Rule** (ห้ามลบ Parent record ที่มี Child record อ้างอิง) |
| **5** | **SELECT with JOIN** | ดึงรายการสินค้าใกล้หมดสต็อก | แสดงคำสั่ง `SELECT p.*, c.category_name, s.supplier_name FROM PRODUCT p JOIN ...` | อธิบายการทำ INNER JOIN เชื่อม 3 ตาราง และการคัดกรองด้วย `WHERE stock_qty <= reorder_point` |
| **6** | **Atomic Transaction** | ทำการขายสินค้าเลย์ 2 ซองผ่าน POS | แสดง `BEGIN TRANSACTION` &rarr; `INSERT INTO RECEIPT` &rarr; `INSERT INTO SALES` &rarr; `UPDATE stock_qty` &rarr; `COMMIT` | อธิบายคุณสมบัติ **ACID**: หากขั้นตอนใดล้มเหลว ระบบจะ `ROLLBACK` ป้องกันสต็อกติดลบหรือข้อมูลไม่สอดคล้อง |

---

## 5. แผนการดำเนินงานทางเทคนิค (Implementation Steps)

1. **สร้าง Component `DualPresentationView.tsx`**:
   - รวมหน้าฝั่ง Client Controller (POS/CRUD) และฝั่ง SSMS Studio Simulator เข้าด้วยกัน
   - เพิ่มปุ่มเปิดหน้าต่างแบบเต็มจอ (Full View Mode) สำหรับฉายโปรเจกเตอร์
2. **สร้างสคริปต์ส่งออก MSSQL ครบวงจร (`database_setup_mssql.sql` และ `seed_data_mssql.sql`)**:
   - ให้ดาวน์โหลดได้ด้วยคลิกเดียวจากในเว็บแอป เพื่อนำไปรันบน SSMS ในโน้ตบุ๊กจริงได้ทันที
3. **สร้างโมดูล Adapter สำหรับเชื่อมต่อ Node.js `mssql` Driver**:
   - รองรับการสลับโหมดระหว่าง `SQLite Local` และ `Microsoft SQL Server Local (Port 1433)` ผ่านหน้าตั้งค่าการเชื่อมต่อ
4. **จัดทำคู่มือสรุปบทพูด (Presentation Cue Sheet)**:
   - บรรจุลงในแท็บคู่มือนำเสนอ เพื่อให้นักศึกษาทั้ง 4 คนแบ่งหน้าที่กันพูดอธิบายซอร์สโค้ดและดีบักได้อย่างมั่นใจ

---

*กรุณากดปุ่ม **Proceed** ด้านล่างเพื่อให้ระบบเริ่มดำเนินการสร้างหน้าจอสาธิต 2 จอ (Dual-Screen Presentation Studio) และไฟล์สคริปต์ T-SQL สำหรับรันบน SSMS จริงทันทีครับ*
