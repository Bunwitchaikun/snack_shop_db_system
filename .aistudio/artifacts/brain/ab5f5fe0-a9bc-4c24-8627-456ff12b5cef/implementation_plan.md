# แผนการปรับปรุงระบบ Snack Shop — Database Management System
ตามเอกสารรายงานฉบับสมบูรณ์ CS430 Final Project (มหาวิทยาลัยกรุงเทพ)

เอกสารรายงานฉบับสมบูรณ์ (PDF 34 หน้า) มีจุดสำคัญที่ต้องนำมาปรับให้สอดคล้องกันแบบ 100% ดังนี้:

---

## 1. การปรับโครงสร้างฐานข้อมูลเป็น 10 ตารางตามรายงาน (Schema & Tables Alignment)
ในรายงานหน้า 6-9, 10, และ 19-32 กำหนดโครงสร้างฐานข้อมูลสัมพันธ์ไว้ **10 ตาราง** (7 Main Entities + 3 Composite Entities):

1. **`SUPPLIER`** (`supplier_id` PK, `supplier_name`, `address`, `phone`)
2. **`CATEGORY`** (`category_id` PK, `category_name` UNIQUE)
3. **`PRODUCT`** (`product_id` PK, `product_name`, `stock_qty`, `unit_price`, `reorder_point`, `supplier_id` FK, `category_id` FK)
4. **`EMPLOYEE`** (`employee_id` PK, `employee_name`, `phone`)
5. **`PURCHASE_ORDER`** (`purchase_id` PK, `purchase_date`, `supplier_id` FK, `employee_id` FK, `status`)
6. **`PURCHASING`** (Composite Entity การจัดซื้อ): (`product_id` PK/FK, `purchase_id` PK/FK, `quantity_ordered`)
7. **`DELIVERY_NOTE`** (`delivery_no` PK, `delivery_date`, `supplier_id` FK, `purchase_id` FK/UNIQUE, `received_at`, `received_by_employee_id` FK)
8. **`SHIPPING`** (Composite Entity การจัดส่งสินค้า): (`delivery_no` PK/FK, `product_id` PK/FK, `wholesale_unit_price`)
9. **`RECEIPT`** (`receipt_no` PK, `receipt_date`, `employee_id` FK, `payment_method`)
10. **`SALES`** (Composite Entity การจำหน่ายสินค้า): (`receipt_no` PK/FK, `product_id` PK/FK, `quantity_sold`, `sale_unit_price`)

> **การปรับปรุงในโค้ด**: ปรับ `src/server/db.ts` และ `src/server/api.ts` ให้รองรับทั้ง 10 ตารางจริง พร้อมอัปเดตกระบวนการทำ Transaction รับของ (เขียนลง `DELIVERY_NOTE` + `SHIPPING`) และขายของ (เขียนลง `RECEIPT` + `SALES`)

---

## 2. อัปเดตแบบจำลอง Peter Chen Conceptual ER Diagram (หน้า 5 & หน้า 10)
ปรับปรุง SVG Interactive Diagram ใน `src/components/structure/ChenErDiagram.tsx` ให้มี **10 เอนทิตี/ตารางสัมพันธ์** และ **10 ความสัมพันธ์** ตรงตามรายงาน:
1. `HAS` (CATEGORY — PRODUCT, 1:N)
2. `SUPPLIES` (SUPPLIER — PRODUCT, 1:N)
3. `ORDERS FROM` (PURCHASE_ORDER — SUPPLIER, M:1)
4. `CREATES` (EMPLOYEE — PURCHASE_ORDER, 1:N)
5. `PURCHASING` (PRODUCT — PURCHASE_ORDER, M:N Composite)
6. `PREPARES` (PURCHASE_ORDER — DELIVERY_NOTE, 1:1)
7. `ISSUES` (SUPPLIER — DELIVERY_NOTE, 1:N)
8. `SHIPPING` (PRODUCT — DELIVERY_NOTE, M:N Composite)
9. `MAKES` (EMPLOYEE — RECEIPT, 1:N)
10. `SALES` (PRODUCT — RECEIPT, M:N Composite)

---

## 3. ใส่รูปภาพสินค้าจริงในระบบขายหน้าร้าน (POS Product Images)
ตามที่ผู้ใช้เคยแจ้งความต้องการใน POS ("In pos can you insert the image into each product like lay"):
- เพิ่มฟิลด์ `image_url` ในสินค้า หรือชุดรูปภาพขนมสวยงามระดับพรีเมียม (เลย์คลาสสิค, เลย์โนริสาหร่าย, โตโร่ป๊อปคอร์น, เถ้าแก่น้อย, ชาเขียวอิชิตัน, โออิชิ, น้ำสิงห์, โค้ก, คิทแคท, เอ็มแอนด์เอ็ม, ขนมปังฟาร์มเฮ้าส์, บัตเตอร์เค้ก ฯลฯ)
- ออกแบบการแสดงผลการ์ดสินค้าใน POS ให้มีรูปภาพสินค้าขนาดพอเหมาะ พร้อม Fallback สวยงาม

---

## 4. อัปเดตข้อมูลนักศึกษา อาจารย์ผู้สอน และสถาบัน (Team & Course Alignment)
ใน `src/components/presentation/PresentationGuideView.tsx` และส่วนหัวของเว็บ:
- **สถาบัน**: มหาวิทยาลัยกรุงเทพ (Bangkok University) คณะเทคโนโลยีสารสนเทศและนวัตกรรม
- **อาจารย์ผู้สอน**: อาจารย์ SUKIT KUCHAISIT
- **รายชื่อสมาชิกกลุ่ม (4 คน)**:
  1. ณัชพล โพธิ์ตาก 1670700242 (เลขที่ 2)
  2. ธรรมสรณ์ สุวลาภา 1670700291 (เลขที่ 3)
  3. ธนสิทธิ์ บุญวิทย์ชัยกุล 1670701273 (เลขที่ 8)
  4. กนกวรรณ นพฤทธิ์ 1670707197 (เลขที่ 38)
- อัปเดตแบบฟอร์มพิมพ์เขียนอธิบายโค้ดด้วยลายมือ (Printable Sheet) ให้แสดงชื่อและรหัสนักศึกษาทั้ง 4 คนอย่างถูกต้อง

---

## 5. อัปเดต Data Dictionary & DBMS Lab
- ปรับ Data Dictionary ให้แสดงข้อมูลทั้ง 10 ตารางตรงตามตารางสรุปหน้า 32 ในรายงาน (34 Attributes)
- ตรวจสอบและรัน Instructor Demo Tests ทั้งหมด ให้ผ่าน 100% ตรวจสอบความถูกต้องของ Foreign Key และ Atomic Rollback

---

### ขั้นตอนการดำเนินการ (Execution Steps):
1. ปรับ `src/server/db.ts` และ `src/server/api.ts` (10 tables, seed data, transactions).
2. เพิ่มรูปภาพสินค้าใน POS และอัปเดต `SalesPosView.tsx`.
3. ปรับปรุง `ChenErDiagram.tsx` และ `DatabaseStructureView.tsx` ให้มี 10 ความสัมพันธ์ครบถ้วน.
4. ปรับปรุง `PresentationGuideView.tsx` ด้วยข้อมูลสมาชิกและอาจารย์จากมหาวิทยาลัยกรุงเทพ.
5. ทดสอบ Unit Tests, Compile, และตรวจสอบผ่าน Browser Playwright.
