export const seedData: Record<string, Record<string, unknown>[]> = {
  SUPPLIER: [
    { supplier_id: 'SUP-01', supplier_name: 'บจก. สยามขนมหวานเทรดดิ้ง', address: '128 ถ.สีลม แขวงสุริยวลวงศ์ เขตบางรัก กรุงเทพฯ 10500', phone: '02-555-0191' },
    { supplier_id: 'SUP-02', supplier_name: 'บมจ. เครื่องดื่มไทยแลนด์ เบเวอเรจ', address: '459 ถ.สุขุมวิท 71 พระโขนงเหนือ วัฒนา กรุงเทพฯ 10110', phone: '02-777-3829' },
    { supplier_id: 'SUP-03', supplier_name: 'บจก. เบเกอรี่โกลบอลซัพพลาย', address: '88 หมู่ 3 ถ.พหลโยธิน คลองหนึ่ง คลองหลวง ปทุมธานี 12120', phone: '02-999-4455' },
  ],
  CATEGORY: [
    { category_id: 'CAT-01', category_name: 'ขนมขบเคี้ยวและมันฝรั่ง (Snacks & Chips)' },
    { category_id: 'CAT-02', category_name: 'เครื่องดื่มและชาเขียว (Beverages & Tea)' },
    { category_id: 'CAT-03', category_name: 'ช็อกโกแลตและลูกอม (Confectionery)' },
    { category_id: 'CAT-04', category_name: 'เบเกอรี่และคุกกี้ (Bakery & Cookies)' },
  ],
  EMPLOYEE: [
    { employee_id: 'EMP-01', employee_name: 'ธนสิทธิ์ วัฒนชัย (หัวหน้างาน)', phone: '081-445-9821' },
    { employee_id: 'EMP-02', employee_name: 'นภาพร สุขสมบูรณ์ (พนักงานขาย)', phone: '089-223-4112' },
    { employee_id: 'EMP-03', employee_name: 'ภัทรพล เจริญกิจ (เจ้าหน้าที่คลัง)', phone: '086-778-9034' },
  ],
  PRODUCT: [
    { product_id: 'PRD-001', product_name: 'เลย์ มันฝรั่งทอดกรอบ รสคลาสสิค 50g', stock_qty: 48, unit_price: 25, reorder_point: 10, supplier_id: 'SUP-01', category_id: 'CAT-01' },
    { product_id: 'PRD-002', product_name: 'เลย์ รสโนริสาหร่าย 50g', stock_qty: 32, unit_price: 25, reorder_point: 10, supplier_id: 'SUP-01', category_id: 'CAT-01' },
    { product_id: 'PRD-003', product_name: 'โตโร่ ป๊อปคอร์น รสคาราเมล 70g', stock_qty: 24, unit_price: 30, reorder_point: 8, supplier_id: 'SUP-01', category_id: 'CAT-01' },
    { product_id: 'PRD-004', product_name: 'เถ้าแก่น้อย สาหร่ายทอด รสเผ็ด 32g', stock_qty: 18, unit_price: 39, reorder_point: 5, supplier_id: 'SUP-01', category_id: 'CAT-01' },
    { product_id: 'PRD-005', product_name: 'อิชิตัน ชาเขียว รสน้ำผึ้งมะนาว 420ml', stock_qty: 40, unit_price: 20, reorder_point: 12, supplier_id: 'SUP-02', category_id: 'CAT-02' },
    { product_id: 'PRD-006', product_name: 'โออิชิ กรีนที รสข้าวญี่ปุ่น 380ml', stock_qty: 35, unit_price: 20, reorder_point: 12, supplier_id: 'SUP-02', category_id: 'CAT-02' },
    { product_id: 'PRD-007', product_name: 'สิงห์ น้ำดื่มสะอาด 600ml', stock_qty: 72, unit_price: 10, reorder_point: 20, supplier_id: 'SUP-02', category_id: 'CAT-02' },
    { product_id: 'PRD-008', product_name: 'โค้ก ออริจินัล 325ml', stock_qty: 60, unit_price: 16, reorder_point: 15, supplier_id: 'SUP-02', category_id: 'CAT-02' },
    { product_id: 'PRD-009', product_name: 'คิทแคท ช็อกโกแลตเวเฟอร์ 35g', stock_qty: 28, unit_price: 22, reorder_point: 8, supplier_id: 'SUP-01', category_id: 'CAT-03' },
    { product_id: 'PRD-010', product_name: 'เอ็มแอนด์เอ็ม ช็อกโกแลตนม 37g', stock_qty: 22, unit_price: 29, reorder_point: 6, supplier_id: 'SUP-01', category_id: 'CAT-03' },
    { product_id: 'PRD-011', product_name: 'ฮอลล์ ลูกอมรสน้ำผึ้งผสมเลมอน', stock_qty: 50, unit_price: 12, reorder_point: 10, supplier_id: 'SUP-01', category_id: 'CAT-03' },
    { product_id: 'PRD-012', product_name: 'ฟาร์มเฮ้าส์ ขนมปังแซนด์วิชตัดขอบ', stock_qty: 15, unit_price: 36, reorder_point: 5, supplier_id: 'SUP-03', category_id: 'CAT-04' },
    { product_id: 'PRD-013', product_name: 'บัตเตอร์เค้ก วานิลลาเนยสด 65g', stock_qty: 8, unit_price: 28, reorder_point: 5, supplier_id: 'SUP-03', category_id: 'CAT-04' },
    { product_id: 'PRD-014', product_name: 'คุกกี้เนยสด ช็อกโกแลตชิพ 80g', stock_qty: 4, unit_price: 45, reorder_point: 6, supplier_id: 'SUP-03', category_id: 'CAT-04' },
  ],
  PURCHASE_ORDER: [
    { purchase_id: 'PO-2026-001', purchase_date: '2026-10-25 09:30:00', supplier_id: 'SUP-01', employee_id: 'EMP-01', status: 'RECEIVED' },
    { purchase_id: 'PO-2026-002', purchase_date: '2026-10-28 11:00:00', supplier_id: 'SUP-02', employee_id: 'EMP-01', status: 'ORDERED' },
  ],
  PURCHASING: [
    { product_id: 'PRD-001', purchase_id: 'PO-2026-001', quantity_ordered: 50, unit_cost: 18 },
    { product_id: 'PRD-002', purchase_id: 'PO-2026-001', quantity_ordered: 40, unit_cost: 18 },
    { product_id: 'PRD-005', purchase_id: 'PO-2026-002', quantity_ordered: 30, unit_cost: 0 },
    { product_id: 'PRD-007', purchase_id: 'PO-2026-002', quantity_ordered: 50, unit_cost: 0 },
  ],
  DELIVERY_NOTE: [
    { delivery_no: 'DEL-2026-001', delivery_date: '2026-10-26', supplier_id: 'SUP-01', purchase_id: 'PO-2026-001', supplier_note_no: 'DN-2026-001', received_at: '2026-10-26 14:15:00', received_by_employee_id: 'EMP-03' },
  ],
  SHIPPING: [
    { delivery_no: 'DEL-2026-001', product_id: 'PRD-001', wholesale_unit_price: 18 },
    { delivery_no: 'DEL-2026-001', product_id: 'PRD-002', wholesale_unit_price: 18 },
  ],
  RECEIPT: [
    { receipt_no: 'REC-20261029-001', receipt_date: '2026-10-29 10:45:00', employee_id: 'EMP-02', payment_method: 'CASH' },
    { receipt_no: 'REC-20261030-002', receipt_date: '2026-10-30 15:20:00', employee_id: 'EMP-02', payment_method: 'TRANSFER' },
  ],
  SALES: [
    { receipt_no: 'REC-20261029-001', product_id: 'PRD-001', quantity_sold: 2, sale_unit_price: 25 },
    { receipt_no: 'REC-20261029-001', product_id: 'PRD-005', quantity_sold: 1, sale_unit_price: 20 },
    { receipt_no: 'REC-20261030-002', product_id: 'PRD-003', quantity_sold: 1, sale_unit_price: 30 },
    { receipt_no: 'REC-20261030-002', product_id: 'PRD-008', quantity_sold: 2, sale_unit_price: 16 },
    { receipt_no: 'REC-20261030-002', product_id: 'PRD-009', quantity_sold: 1, sale_unit_price: 22 },
  ],
};
