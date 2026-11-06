# Real-time Action Notification & SQL Execution Detail Inspector

ระบบแจ้งเตือน Toast ป๊อปอัปมุมล่างขวาแบบเรียลไทม์เมื่อมีการเปลี่ยนแปลงข้อมูลบน Frontend ทุกหน้า พร้อมหน้าต่าง Modal แสดงรายละเอียดคำสั่ง T-SQL / SQLite, Execution Log, และ Live Table Snapshot ที่ไฮไลต์แถวที่เกิดการเปลี่ยนแปลงทันที เพื่อสนับสนุนการสาธิตอาจารย์ในวิชา CS430

## User Review & Critical Decisions

> [!IMPORTANT]
> สรุปแนวทางจากการตอบคำถามของผู้ใช้ (Clarifying Answers):
> - **ตำแหน่งการแจ้งเตือน**: กล่อง Toast แจ้งเตือนมุมล่างขวา (Bottom-Right Toast) พร้อมปุ่มกด "ดู Detail (SQL & ตาราง)"
> - **การแสดงรายละเอียดเมื่อกดดู Detail**: หน้าต่างป๊อปอัป Modal สรุปทั้งคำสั่ง SQL, ค่า Parameters, เวลาประมวลผล (ms), จำนวนแถวที่กระทบ (Rows Affected), และตารางข้อมูลปัจจุบัน (Live Table Snapshot) พร้อมไฮไลต์แถวที่เพิ่งถูกเพิ่ม/แก้ไข
> - **ขอบเขตการทำงาน**: ครอบคลุมทุกหน้าและทุกตารางในระบบ (`SUPPLIER`, `PRODUCT`, `CATEGORY`, `RECEIPT`/`SALES` ใน POS, `PURCHASE_ORDER`/`PURCHASING`, `DELIVERY_NOTE`/`SHIPPING`)

- **Confirmed Decision 1**: สร้างระบบ Notification Context ส่วนกลางที่เชื่อมต่อกับ API Client และ Backend Mutation ทุกจุด เพื่อให้ไม่ว่าผู้ใช้จะกดบันทึกหรือลบข้อมูลจากหน้าใด การแจ้งเตือนจะทำงานอัตโนมัติ
- **Confirmed Decision 2**: Modal Detail จะมี 3 แท็บหลัก ได้แก่ (1) SQL Command & Parameters, (2) Live Table Snapshot (แสดงตารางจริงล่าสุดพร้อมไฮไลต์), และ (3) Execution Log & Relational Constraints

---

## 1. Overview & Core Concept

- **What It Does**: เมื่อผู้ใช้ทำรายการใดๆ ในระบบ เช่น เพิ่ม/ลบผู้จัดจำหน่าย (Suppliers), เพิ่ม/แก้ไข/ลบสินค้า (Products), บันทึกหมวดหมู่ (Categories), สั่งซื้อสินค้า (Purchase Order), รับของเข้าคลัง (Delivery Note), หรือคิดเงินขายขนมที่หน้าร้าน (POS Sales) ระบบจะแสดงการแจ้งเตือนลอยมุมล่างขวาทันที (เช่น *"เพิ่มผู้จัดจำหน่ายสำเร็จ (SUP-04: บจก. ยูโรเปี้ยนสแน็คส์)"*) พร้อมปุ่ม "ดู Detail" ที่เปิดดูคำสั่ง SQL ที่เบื้องหลังใช้งานและสภาพของตารางฐานข้อมูล ณ ปัจจุบัน
- **Target Audience / Persona**: นักศึกษาและอาจารย์ผู้ตรวจโปรเจกต์ (อาจารย์ SUKIT KUCHAISIT) ในวิชา CS430 Database Management Systems ที่ต้องการเห็นความสัมพันธ์แบบ 1:1 ระหว่างการกระทำของ User บน UI กับคำสั่ง SQL และความเปลี่ยนแปลงในฐานข้อมูล
- **Key Value**: ตอบโจทย์เกณฑ์การให้คะแนนของอาจารย์อย่างตรงจุด ทำให้อาจารย์เห็นอย่างชัดเจนว่าการคลิกปุ่มบนหน้าเว็บสั่งการคำสั่ง SQL ใด (INSERT/UPDATE/DELETE/TRANSACTION) และทำให้ตารางใดใน 10 ตารางเปลี่ยนแปลงอย่างไร

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Triggering Operation**: ผู้ใช้กดเพิ่มผู้จัดจำหน่ายใหม่ในหน้า `จัดการผู้จัดจำหน่าย (Suppliers)`
2. **Bottom-Right Toast Arrival**:
   - กล่อง Toast สไตล์ Glassmorphism เรียบหรู ขนาดกะทัดรัด ปรากฏขึ้นที่มุมล่างขวา
   - แสดงไอคอนสถานะ (สำเร็จ/ข้อผิดพลาด), หัวข้อ (เช่น "เพิ่มผู้จัดจำหน่ายสำเร็จ"), ชื่อผู้จัดจำหน่าย, ชนิดคำสั่ง `INSERT INTO SUPPLIER` และเวลาที่ใช้ (เช่น `1.2 ms`)
   - มีปุ่ม action ชัดเจน: `ดู Detail (SQL & ตาราง)` และปุ่มกากบาทปิด
   - มี Progress Bar นับเวลาถอยหลัง (Auto-dismiss ใน 6 วินาที หากไม่ได้คลิก)
3. **Opening SQL Detail Modal**:
   - เมื่อคลิก `ดู Detail` หน้าต่าง Modal ขนาดใหญ่ (Max-w-4xl) จะเปิดขึ้นมาอย่างนุ่มนวล
   - **ส่วนหัว (Header)**: แสดงชื่อการทำงาน, สถานะ Success/Error, เวลาประมวลผล (ms), Rows Affected, และเวลาในกรุงเทพฯ (Bangkok Time)
   - **แท็บ 1: คำสั่ง SQL (SQL Query)**: ไฮไลต์โค้ดสีสันสวยงาม มีทั้งคำสั่ง SQLite Live และคำสั่ง T-SQL สำหรับ MS SQL Server พร้อมตารางแจกแจง Parameters และปุ่ม Copy SQL
   - **แท็บ 2: สภาพตารางปัจจุบัน (Live Table Snapshot)**: ดึงข้อมูลล่าสุดของตารางที่ได้รับผลกระทบ (เช่น ตาราง `SUPPLIER`) มาแสดงเป็นตาราง Data Grid จัดเต็ม โดยแถวที่เพิ่งเพิ่มเข้ามาจะถูกไฮไลต์สีเขียวอ่อน พร้อมป้ายกำกับ "แถวล่าสุดที่เปลี่ยนแปลง"
   - **แท็บ 3: DBMS Log & Integrity Constraints**: แสดง Transaction ID, Foreign Key Enforcement, และความสัมพันธ์ตาม ER Diagram (1:N Product)

### Visual Identity & Theme
- **Color Palette**:
  - พื้นผิว: Slate Neutral (`bg-white dark:bg-slate-900`) ขอบเส้นละเอียด (`border-slate-200 dark:border-slate-800`)
  - Accent Success: Emerald Green (`#10B981` / `bg-emerald-500/10 text-emerald-600`)
  - Accent Action: Royal Blue (`#2563EB` / `#007AFF`)
  - Accent Error: Crimson Red (`#EF4444`)
  - Code Block: JetBrains Dark Theme (`#0F172A`)
- **Typography & Hierarchy**:
  - ตัวเลขและมาตรวัดใช้ `font-mono tabular-nums`
  - ข้อความหัวเรื่องใช้ SemiBold สะอาดตา ปราศจาก AI Slop
- **Zero-Pill Discipline**: ข้อมูล Metadata แสดงด้วยข้อความสะอาดตาคั่นด้วยจุดกลม `·` ไม่ใช้ Pill Badge ซ้อนการ์ด

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Centralized Toast & Modal Controller (Global Provider)**
  - *Chosen Approach*: สร้าง `SqlNotificationProvider` ครอบระดับ Root ของแอปพลิเคชัน และต่อท่อเข้ากับ `apiClient` โดยตรง
  - *Why*: ป้องกันการเขียนโค้ดซ้ำซ้อนในแต่ละหน้า และรับประกันว่าทุกการเปลี่ยนแปลง (Suppliers, Categories, Products, POS, Purchases, DBMS Lab) จะได้รับการดักจับและแจ้งเตือนอย่างทั่วถึง
  - *Alternatives Considered*: เขียน State แจ้งเตือนแยกเป็นรายหน้า ซึ่งจะเกิดความไม่ต่อเนื่อง และบางหน้าอาจตกหล่น
- **Decision 2: Direct Server-side SQL Log Attaching & Live Table Snapshot**
  - *Chosen Approach*: ปรับปรุง Server Response ใน `src/server/api.ts` ให้แนบ `sqlLog` วัตถุที่สร้างจากการรันคำสั่งจริงกลับมาในผลลัพธ์ พร้อมระบุ `targetTable` และ `targetId` และให้ Client ดึง Snapshot สดของตารางนั้นมาแสดง
  - *Why*: ทำให้ข้อมูล SQL ที่แสดงใน Modal เป็นคำสั่งที่เกิดขึ้นจริงบนฐานข้อมูล (Real Execution) ไม่ใช่การ Mock ขึ้นมาลอยๆ

---

## 4. Technical Architecture & Data Strategy

### System Architecture Diagram

```
┌────────────────────────────────────────────────────────────────────────┐
│                        FRONTEND CLIENT                                 │
│                                                                        │
│  [Suppliers / Products / POS / Categories / Purchases Views]           │
│                           │ (User Mutation Action)                     │
│                           ▼                                            │
│                 [apiClient Wrapper Method]                             │
│                           │                                            │
│            ┌──────────────┴──────────────┐                             │
│            ▼ (HTTP Request)              ▼ (Notify Event)              │
│      [Node.js Server]         [SqlNotificationContext]                 │
│            │                             │                             │
│            │ (Executes SQL & Log)        ├─► [Bottom-Right Toast]      │
│            ▼                             │     (Quick summary)         │
│     [Better-SQLite3 DB]                  ▼                             │
│            │                  [SQL Execution Detail Modal]             │
│            │                    ├─ Tab 1: SQL Code (SQLite/T-SQL)      │
│            │                    ├─ Tab 2: Live Table Snapshot (Diff)   │
│            ▼                    └─ Tab 3: DBMS Log & Integrity         │
│     (Response + sqlLog)                  ▲                             │
│            │                             │ (Reads fresh table data)    │
│            └─────────────────────────────┘                             │
└────────────────────────────────────────────────────────────────────────┘
```

### Data Model & Notification Payload

```typescript
export interface SqlNotificationPayload {
  id: string;
  timestamp: string;
  type: 'success' | 'error';
  title: string;
  message: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE' | 'SELECT' | 'TRANSACTION' | 'CONNECT';
  targetTable: 'SUPPLIER' | 'CATEGORY' | 'PRODUCT' | 'EMPLOYEE' | 'PURCHASE_ORDER' | 'PURCHASING' | 'DELIVERY_NOTE' | 'SHIPPING' | 'RECEIPT' | 'SALES' | string;
  targetId?: string;
  sql: string;
  mssqlEquivalent?: string;
  parameters: any[];
  durationMs: number;
  rowsAffected: number;
  errorMessage?: string;
}
```

### Plan of Action & Files to Update
1. **Server Layer (`src/server/api.ts` & `src/server/db.ts`)**:
   - ตรวจสอบและปรับปรุง Endpoint CRUD สำหรับ `SUPPLIER`, `CATEGORY`, `PRODUCT`, `PURCHASE_ORDER`, `PURCHASES/RECEIVE`, และ `SALES` ให้บันทึก `logSqlExecution` และส่งคืน `sqlLog` พร้อมชื่อตาราง (`targetTable`) และ ID
2. **Context & State Layer (`src/context/SqlNotificationContext.tsx`)**:
   - สร้าง Context จัดการคิวการแจ้งเตือน (Toasts) และจัดการ State ของ Modal สำหรับดูรายละเอียด
3. **UI Components**:
   - `src/components/notifications/SqlToastContainer.tsx`: แสดง Toast มุมล่างขวาพร้อมแอนิเมชัน การนับถอยหลัง และปุ่ม "ดู Detail"
   - `src/components/notifications/SqlDetailModal.tsx`: หน้าต่าง Modal แสดงคำสั่ง SQL (SQLite + MS SQL Server), ค่าตัวแปร, และตารางข้อมูลปัจจุบันที่มีการไฮไลต์แถวที่กระทบ
4. **Integration with `apiClient.ts` & Views**:
   - ปรับ `apiClient.ts` ให้เรียก Trigger การแจ้งเตือนเมื่อการทำรายการสำเร็จหรือล้มเหลว
   - อัปเดต `App.tsx` ให้หุ้มด้วย `SqlNotificationProvider` และเรนเดอร์ Toast Container กับ Modal
5. **Verification**:
   - รัน `compile_applet` และ `lint_applet`
   - ทดสอบจำลองการเพิ่ม Supplier, Product, Category และ POS เพื่อตรวจสอบความถูกต้องของการเด้งเตือนและการเปิดดูตาราง Snapshot
