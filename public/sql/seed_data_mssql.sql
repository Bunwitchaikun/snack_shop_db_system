-- ============================================================================
-- CS430 Database Management Systems - Bangkok University (Semester 1/2569)
-- Initial Realistic Seed Data for Microsoft SQL Server (10 Tables)
-- ============================================================================

USE SnackShopDB;
GO

SET NOCOUNT ON;

-- 1. SUPPLIER (3 ราย)
INSERT INTO SUPPLIER (supplier_id, supplier_name, address, phone) VALUES
('SUP-01', N'บจก. สยามขนมหวานเทรดดิ้ง', N'128 ถ.สีลม แขวงสุริยวลวงศ์ เขตบางรัก กรุงเทพฯ 10500', '02-555-0191'),
('SUP-02', N'บมจ. เครื่องดื่มไทยแลนด์ เบเวอเรจ', N'459 ถ.สุขุมวิท 71 พระโขนงเหนือ วัฒนา กรุงเทพฯ 10110', '02-777-3829'),
('SUP-03', N'บจก. เบเกอรี่โกลบอลซัพพลาย', N'88 หมู่ 3 ถ.พหลโยธิน คลองหนึ่ง คลองหลวง ปทุมธานี 12120', '02-999-4455');

-- 2. CATEGORY (4 หมวด)
INSERT INTO CATEGORY (category_id, category_name) VALUES
('CAT-01', N'ขนมขบเคี้ยวและมันฝรั่ง (Snacks & Chips)'),
('CAT-02', N'เครื่องดื่มและชาเขียว (Beverages & Tea)'),
('CAT-03', N'ช็อกโกแลตและลูกอม (Confectionery)'),
('CAT-04', N'เบเกอรี่และคุกกี้ (Bakery & Cookies)');

-- 4. EMPLOYEE (3 พนักงาน)
INSERT INTO EMPLOYEE (employee_id, employee_name, phone) VALUES
('EMP-01', N'ธนสิทธิ์ วัฒนชัย (หัวหน้างาน)', '081-445-9821'),
('EMP-02', N'นภาพร สุขสมบูรณ์ (พนักงานขาย)', '089-223-4112'),
('EMP-03', N'ภัทรพล เจริญกิจ (เจ้าหน้าที่คลัง)', '086-778-9034');

-- 3. PRODUCT (14 รายการ)
INSERT INTO PRODUCT (product_id, product_name, stock_qty, unit_price, reorder_point, supplier_id, category_id) VALUES
('PRD-001', N'เลย์ มันฝรั่งทอดกรอบ รสคลาสสิค 50g', 48, 25.00, 10, 'SUP-01', 'CAT-01'),
('PRD-002', N'เลย์ รสโนริสาหร่าย 50g', 32, 25.00, 10, 'SUP-01', 'CAT-01'),
('PRD-003', N'โตโร่ ป๊อปคอร์น รสคาราเมล 70g', 24, 30.00, 8, 'SUP-01', 'CAT-01'),
('PRD-004', N'เถ้าแก่น้อย สาหร่ายทอด รสเผ็ด 32g', 18, 39.00, 5, 'SUP-01', 'CAT-01'),

('PRD-005', N'อิชิตัน ชาเขียว รสน้ำผึ้งมะนาว 420ml', 40, 20.00, 12, 'SUP-02', 'CAT-02'),
('PRD-006', N'โออิชิ กรีนที รสข้าวญี่ปุ่น 380ml', 35, 20.00, 12, 'SUP-02', 'CAT-02'),
('PRD-007', N'สิงห์ น้ำดื่มสะอาด 600ml', 72, 10.00, 20, 'SUP-02', 'CAT-02'),
('PRD-008', N'โค้ก ออริจินัล 325ml', 60, 16.00, 15, 'SUP-02', 'CAT-02'),

('PRD-009', N'คิทแคท ช็อกโกแลตเวเฟอร์ 35g', 28, 22.00, 8, 'SUP-01', 'CAT-03'),
('PRD-010', N'เอ็มแอนด์เอ็ม ช็อกโกแลตนม 37g', 22, 29.00, 6, 'SUP-01', 'CAT-03'),
('PRD-011', N'ฮอลล์ ลูกอมรสน้ำผึ้งผสมเลมอน', 50, 12.00, 10, 'SUP-01', 'CAT-03'),

('PRD-012', N'ฟาร์มเฮ้าส์ ขนมปังแซนด์วิชตัดขอบ', 15, 36.00, 5, 'SUP-03', 'CAT-04'),
('PRD-013', N'บัตเตอร์เค้ก วานิลลาเนยสด 65g', 8, 28.00, 5, 'SUP-03', 'CAT-04'),
('PRD-014', N'คุกกี้เนยสด ช็อกโกแลตชิพ 80g', 4, 45.00, 6, 'SUP-03', 'CAT-04');

-- 5. PURCHASE_ORDER & 6. PURCHASING
INSERT INTO PURCHASE_ORDER (purchase_id, purchase_date, supplier_id, employee_id, status) VALUES
('PO-2026-001', '2026-10-25 09:30:00', 'SUP-01', 'EMP-01', 'RECEIVED'),
('PO-2026-002', '2026-10-28 11:00:00', 'SUP-02', 'EMP-01', 'ORDERED');

INSERT INTO PURCHASING (product_id, purchase_id, quantity_ordered) VALUES
('PRD-001', 'PO-2026-001', 50),
('PRD-002', 'PO-2026-001', 40),
('PRD-005', 'PO-2026-002', 30),
('PRD-007', 'PO-2026-002', 50);

-- 7. DELIVERY_NOTE & 8. SHIPPING
INSERT INTO DELIVERY_NOTE (delivery_no, delivery_date, supplier_id, purchase_id, received_at, received_by_employee_id) VALUES
('DEL-2026-001', '2026-10-26', 'SUP-01', 'PO-2026-001', '2026-10-26 14:15:00', 'EMP-03');

INSERT INTO SHIPPING (delivery_no, product_id, wholesale_unit_price) VALUES
('DEL-2026-001', 'PRD-001', 18.00),
('DEL-2026-001', 'PRD-002', 18.00);

-- 9. RECEIPT & 10. SALES
INSERT INTO RECEIPT (receipt_no, receipt_date, employee_id, payment_method) VALUES
('REC-20261029-001', '2026-10-29 10:45:00', 'EMP-02', 'CASH'),
('REC-20261030-002', '2026-10-30 15:20:00', 'EMP-02', 'TRANSFER');

INSERT INTO SALES (receipt_no, product_id, quantity_sold, sale_unit_price) VALUES
('REC-20261029-001', 'PRD-001', 2, 25.00),
('REC-20261029-001', 'PRD-005', 1, 20.00),
('REC-20261030-002', 'PRD-003', 1, 30.00),
('REC-20261030-002', 'PRD-008', 2, 16.00),
('REC-20261030-002', 'PRD-009', 1, 22.00);

PRINT '=== Initial Seed Data for all 10 Tables Populated Successfully ===';
GO
