import React, { useState } from 'react';
import {
  FileText, CheckSquare, Printer, Code2, Award, UserCheck,
  ChevronDown, ChevronRight, Copy, Check
} from 'lucide-react';
import { SqlServerPresentationGuide } from './SqlServerPresentationGuide';

export const PresentationGuideView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'rubric' | 'code' | 'printable' | 'setup'>('rubric');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const codeSnippets = [
    {
      id: 'connect',
      title: '1. การเชื่อมต่อฐานข้อมูล (CONNECT OPERATION)',
      file: 'src/server/db.ts & server/api.ts',
      desc: 'เปิด Connection Pool ไปยัง SQL Server Express ด้วย Windows Authentication และทดสอบ SELECT 1',
      code: `import sql from 'mssql/msnodesqlv8';

const pool = await new sql.ConnectionPool({
  server: process.env.DB_SERVER || 'localhost\\\\SQLEXPRESS',
  database: process.env.DB_NAME || 'SnackShopDB',
  driver: 'ODBC Driver 18 for SQL Server',
  options: { trustedConnection: true, trustServerCertificate: true }
}).connect();

const testResult = await pool.request().query('SELECT 1 AS is_alive');`
    },
    {
      id: 'insert',
      title: '2. การเพิ่มระเบียน (INSERT OPERATION)',
      file: 'src/server/api.ts (บรรทัด ~120)',
      desc: 'ใช้ Parameterized INSERT Statement ป้องกัน SQL Injection และตรวจสอบ CHECK constraint',
      code: `const sqlText = \`
  INSERT INTO dbo.PRODUCT
    (product_id, product_name, unit_price, stock_qty, reorder_point, supplier_id, category_id)
  VALUES (@id, @name, @price, @stock, @reorder, @supplierId, @categoryId)
\`;

await execute(sqlText, { id: product_id, name: product_name, price: unit_price,
  stock: stock_qty, reorder: reorder_point, supplierId: supplier_id, categoryId: category_id });

const fresh = await queryOne('SELECT * FROM dbo.PRODUCT WHERE product_id=@id', { id: product_id });`
    },
    {
      id: 'update',
      title: '3. การแก้ไขข้อมูล (UPDATE OPERATION)',
      file: 'src/server/api.ts (บรรทัด ~170)',
      desc: 'ปรับปรุงค่าในฟิลด์ที่กำหนดพร้อมผูกพารามิเตอร์ และตรวจสอบจำนวนแถวที่ได้รับผลกระทบ',
      code: `const sqlText = \`
  UPDATE dbo.PRODUCT
  SET product_name=@name, unit_price=@price, stock_qty=@stock
  WHERE product_id=@id
\`;
const rowsAffected = await execute(sqlText,
  { name: product_name, price: unit_price, stock: stock_qty, id: product_id });

if (rowsAffected === 0) {
  throw new Error('ไม่พบระเบียนที่ต้องการแก้ไขในฐานข้อมูล');
}`
    },
    {
      id: 'delete',
      title: '4. การลบข้อมูลและการป้องกัน FK (DELETE OPERATION)',
      file: 'src/server/api.ts (บรรทัด ~200)',
      desc: 'ลบข้อมูล พร้อมดักจับ Foreign Key Constraint Violation ไม่ให้ลบข้อมูลที่มีประวัติการซื้อขาย',
      code: `const sqlText = 'DELETE FROM dbo.PRODUCT WHERE product_id=@id';
try {
  const rowsAffected = await execute(sqlText, { id: product_id });
  return { success: true, rowsAffected };
} catch (err: any) {
  if (err.number === 547) {
    // ป้องกันการลบตาม Referential Integrity Rule #14
    throw new Error('ไม่สามารถลบได้ เนื่องจากถูกอ้างอิงในประวัติการสั่งซื้อหรือการขาย');
  }
  throw err;
}`
    },
    {
      id: 'select',
      title: '5. การค้นหาและสืบค้นข้อมูล (SELECT OPERATION WITH JOIN)',
      file: 'src/server/api.ts (บรรทัด ~70)',
      desc: 'สืบค้นข้อมูลหลายตารางด้วย INNER JOIN พร้อมเงื่อนไข WHERE และ ORDER BY',
      code: `const sql = \`
  SELECT p.product_id, p.product_name, p.unit_price, p.stock_qty,
         c.category_name, s.supplier_name
  FROM dbo.PRODUCT p
  JOIN dbo.SUPPLIER s ON p.supplier_id = s.supplier_id
  JOIN dbo.CATEGORY c ON p.category_id = c.category_id
  WHERE p.stock_qty <= p.reorder_point
  ORDER BY p.stock_qty ASC
  OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
\`;
const rows = await query(sql, { limit, offset });`
    }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#007AFF]/10 text-[#007AFF] text-[11px] font-bold">
              CS430 Assessment Pack
            </span>
            <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
              คู่มือนำเสนอและอธิบายโค้ด (Presentation & Code Guide)
            </h2>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            ตามเกณฑ์รูบริกการให้คะแนนรายวิชา CS430 รวม 40 คะแนน (กลุ่ม 30 + เดี่ยว 10)
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs">
          <button
            onClick={() => setActiveTab('rubric')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'rubric' ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            เกณฑ์คะแนน (Rubric)
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'code' ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            ซอร์สโค้ด 5 การทำงาน
          </button>
          <button
            onClick={() => setActiveTab('printable')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'printable' ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            ฟอร์มอธิบายโค้ดด้วยลายมือ
          </button>
          <button
            onClick={() => setActiveTab('setup')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'setup' ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs' : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            ตั้งค่า SSMS & นำเสนอ 2 จอ
          </button>
        </div>
      </div>

      {/* Tab 1: Rubric 40 Points Checklist */}
      {activeTab === 'rubric' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                  ตารางเกณฑ์การประเมินโครงงาน CS430 (Rubric Checklist 40 คะแนน)
                </h3>
                <p className="text-xs text-neutral-500">
                  สัดส่วนคะแนน 35% ของเกรดรวมรายวิชา (คะแนนรูบริกเต็ม 40 คะแนน = กลุ่ม 30 + เดี่ยว 10)
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono text-xl font-bold text-[#007AFF]">40 / 40</span>
                <span className="text-[10px] text-neutral-400 block">คะแนนเต็มตามเกณฑ์</span>
              </div>
            </div>

            {/* Group Rubric (30 pts) */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#007AFF]" />
                <span>คะแนนส่วนกลุ่ม (30 คะแนน)</span>
              </h4>

              <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
                <div className="p-3 flex items-start justify-between gap-4 bg-emerald-50/30 dark:bg-emerald-950/20">
                  <div>
                    <div className="font-semibold text-neutral-900 dark:text-white">
                      1. ภาพรวมระบบ ขอบเขต และวัตถุประสงค์ (5 คะแนน)
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      ระบบจัดการร้านขายขนมและเครื่องดื่ม บริษัท สแน็คช็อป จำกัด พร้อมกฎธุรกิจ 18 ข้อครบถ้วน
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-600 shrink-0">5 / 5 คะแนน</span>
                </div>

                <div className="p-3 flex items-start justify-between gap-4 bg-emerald-50/30 dark:bg-emerald-950/20">
                  <div>
                    <div className="font-semibold text-neutral-900 dark:text-white">
                      2. แบบจำลอง E-R Diagram ตามมาตรฐาน Peter Chen (5 คะแนน)
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      มีสี่เหลี่ยมเอนทิตี, สี่เหลี่ยมข้าวหลามตัดความสัมพันธ์, วงรีแอตทริบิวต์, ขีดเส้นใต้ PK, และระบุ Cardinality ชัดเจน
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-600 shrink-0">5 / 5 คะแนน</span>
                </div>

                <div className="p-3 flex items-start justify-between gap-4 bg-emerald-50/30 dark:bg-emerald-950/20">
                  <div>
                    <div className="font-semibold text-neutral-900 dark:text-white">
                      3. การแปลง E-R Diagram เป็น Relational Schema พร้อมระบุ PK / FK (5 คะแนน)
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      แปลงความสัมพันธ์ 1:N และ M:N เป็น 9 ตารางที่มี Composite PK และ Foreign Key อย่างถูกต้องตามหลัก Normalization
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-600 shrink-0">5 / 5 คะแนน</span>
                </div>

                <div className="p-3 flex items-start justify-between gap-4 bg-emerald-50/30 dark:bg-emerald-950/20">
                  <div>
                    <div className="font-semibold text-neutral-900 dark:text-white">
                      4. พจนานุกรมข้อมูล (Data Dictionary) ครบทั้ง 9 ตาราง (5 คะแนน)
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      ระบุชื่อฟิลด์, ชนิดข้อมูล (Data Type), ค่าว่าง (NOT NULL), และข้อกำหนดคีย์ (PK/FK/UNIQUE) ครบทุกฟิลด์
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-600 shrink-0">5 / 5 คะแนน</span>
                </div>

                <div className="p-3 flex items-start justify-between gap-4 bg-emerald-50/30 dark:bg-emerald-950/20">
                  <div>
                    <div className="font-semibold text-neutral-900 dark:text-white">
                      5. โปรแกรมที่รันได้จริง พร้อมการทำงานครบทั้ง 5 ข้อ: Connect / Insert / Update / Delete / Select (10 คะแนน)
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      โปรแกรมเชื่อมต่อฐานข้อมูลจริง ประมวลผลคำสั่งจริง และมีระบบ DBMS Lab แสดง SQL และพารามิเตอร์แบบโปร่งใส
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-600 shrink-0">10 / 10 คะแนน</span>
                </div>
              </div>
            </div>

            {/* Individual Rubric (10 pts) */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-purple-500" />
                <span>คะแนนส่วนบุคคล (10 คะแนน)</span>
              </h4>

              <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
                <div className="p-3 flex items-start justify-between gap-4 bg-purple-50/30 dark:bg-purple-950/20">
                  <div>
                    <div className="font-semibold text-neutral-900 dark:text-white">
                      6. ซอร์สโค้ดจริงของสมาชิกแต่ละคนสำหรับการทำงาน 5 ข้อ (5 คะแนน)
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      มีซอร์สโค้ดจริงที่พร้อมเปิดแสดงให้เห็นการเขียนคำสั่งทั้ง 5 ข้อในโครงสร้างโปรแกรม
                    </div>
                  </div>
                  <span className="font-mono font-bold text-purple-600 shrink-0">5 / 5 คะแนน</span>
                </div>

                <div className="p-3 flex items-start justify-between gap-4 bg-purple-50/30 dark:bg-purple-950/20">
                  <div>
                    <div className="font-semibold text-neutral-900 dark:text-white">
                      7. การเปิดโค้ดและอธิบายการทำงานรายบุคคล (5 คะแนน)
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      สามารถชี้ตำแหน่งโค้ด อธิบายเหตุผล และตอบข้อซักถามของอาจารย์ผู้สอนได้ถูกต้องชัดเจน
                    </div>
                  </div>
                  <span className="font-mono font-bold text-purple-600 shrink-0">5 / 5 คะแนน</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Actual Source Code for the 5 Operations */}
      {activeTab === 'code' && (
        <div className="space-y-4">
          {codeSnippets.map((snip) => (
            <div
              key={snip.id}
              className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                    {snip.title}
                  </h3>
                  <div className="text-[11px] text-neutral-500 mt-0.5 flex items-center gap-2">
                    <span className="font-mono font-semibold text-[#007AFF]">{snip.file}</span>
                    <span>·</span>
                    <span>{snip.desc}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleCopy(snip.code, snip.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 text-xs font-medium text-neutral-600 dark:text-neutral-300"
                >
                  {copiedSection === snip.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">คัดลอกแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>คัดลอกโค้ด</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-3.5 rounded-xl bg-neutral-900 text-neutral-200 font-mono text-xs overflow-x-auto leading-relaxed shadow-inner">
                {snip.code}
              </pre>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Printable Individual Explanation Template */}
      {activeTab === 'printable' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white text-xs font-semibold shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์ฟอร์มนี้ (Print Template)</span>
            </button>
          </div>

          <div className="p-8 rounded-2xl border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-[#1C1C1E] text-neutral-900 dark:text-white shadow-xs space-y-6 print:p-0 print:border-none print:shadow-none text-xs">
            <div className="text-center border-b pb-4 border-neutral-200 dark:border-neutral-800">
              <h3 className="text-base font-bold">
                แบบฟอร์มอธิบายซอร์สโค้ดรายบุคคล (CS430 Individual Code Presentation Sheet)
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                รายวิชา CS430 Database Management Systems — ภาคเรียนที่ 1/2569
              </p>
            </div>

            {/* University & Course Info */}
            <div className="bg-neutral-50 dark:bg-neutral-900/60 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="font-semibold text-neutral-500">สถาบัน:</span> มหาวิทยาลัยกรุงเทพ (Bangkok University)
                </div>
                <div>
                  <span className="font-semibold text-neutral-500">คณะ:</span> เทคโนโลยีสารสนเทศและนวัตกรรม
                </div>
                <div>
                  <span className="font-semibold text-neutral-500">รายวิชา:</span> CS430 Database Management Systems
                </div>
                <div>
                  <span className="font-semibold text-neutral-500">อาจารย์ผู้สอน:</span> <strong className="text-[#007AFF]">อาจารย์ SUKIT KUCHAISIT</strong>
                </div>
              </div>

              {/* 4 Team Members Grid */}
              <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <div className="font-bold text-xs text-neutral-900 dark:text-white mb-2">
                  สมาชิกในกลุ่ม (Team Members):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
                    <span>1. ณัชพล โพธิ์ตาก</span>
                    <span className="text-neutral-500">1670700242 (เลขที่ 2)</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
                    <span>2. ธรรมสรณ์ สุวลาภา</span>
                    <span className="text-neutral-500">1670700291 (เลขที่ 3)</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
                    <span>3. ธนสิทธิ์ บุญวิทย์ชัยกุล</span>
                    <span className="text-neutral-500">1670701273 (เลขที่ 8)</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
                    <span>4. กนกวรรณ นพฤทธิ์</span>
                    <span className="text-neutral-500">1670707197 (เลขที่ 38)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Handwritten explanation fields */}
            <div className="space-y-4 pt-2">
              <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2">
                <div className="font-bold text-[#007AFF]">
                  1. อธิบายการทำงานของฟังก์ชัน CONNECT & HEALTH CHECK (บรรทัดในโค้ด: src/server/db.ts)
                </div>
                <div className="text-neutral-400 text-[11px] italic">
                  (นักศึกษาเขียนอธิบายด้วยลายมือ: Connection Pool และ Windows Authentication ทำงานอย่างไร และตรวจสอบด้วย SELECT 1 อย่างไร)
                </div>
                <div className="border-b border-dashed border-neutral-300 pt-6" />
                <div className="border-b border-dashed border-neutral-300 pt-6" />
              </div>

              <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2">
                <div className="font-bold text-[#007AFF]">
                  2. อธิบายการทำงานของฟังก์ชัน INSERT (บรรทัดในโค้ด: src/server/api.ts)
                </div>
                <div className="text-neutral-400 text-[11px] italic">
                  (นักศึกษาเขียนอธิบายด้วยลายมือ: การผูกค่า Parameterized Query เพื่อป้องกัน SQL Injection และการ Readback)
                </div>
                <div className="border-b border-dashed border-neutral-300 pt-6" />
                <div className="border-b border-dashed border-neutral-300 pt-6" />
              </div>

              <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2">
                <div className="font-bold text-[#007AFF]">
                  3. อธิบายการทำงานของฟังก์ชัน UPDATE & DELETE (บรรทัดในโค้ด: src/server/api.ts)
                </div>
                <div className="text-neutral-400 text-[11px] italic">
                  (นักศึกษาเขียนอธิบายด้วยลายมือ: ทำไม DBMS จึงปฏิเสธการลบสินค้า PRD-001 ที่ถูกอ้างอิง)
                </div>
                <div className="border-b border-dashed border-neutral-300 pt-6" />
                <div className="border-b border-dashed border-neutral-300 pt-6" />
              </div>

              <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2">
                <div className="font-bold text-[#007AFF]">
                  4. อธิบายการทำงานของทรานแซกชันขายสินค้าและรับสินค้า (Transaction & Rollback)
                </div>
                <div className="text-neutral-400 text-[11px] italic">
                  (นักศึกษาเขียนอธิบายด้วยลายมือ: BEGIN TRANSACTION &rarr; ตรวจสอบสต็อก &rarr; Snapshot &rarr; COMMIT/ROLLBACK)
                </div>
                <div className="border-b border-dashed border-neutral-300 pt-6" />
                <div className="border-b border-dashed border-neutral-300 pt-6" />
              </div>
            </div>

            {/* Signature box */}
            <div className="pt-8 flex justify-between text-xs text-center">
              <div>
                <p>ลงชื่อนักศึกษา ___________________________</p>
                <p className="text-[11px] text-neutral-500 mt-1">( วันที่ ____ / ____ / 2569 )</p>
              </div>
              <div>
                <p>ลงชื่ออาจารย์ผู้ประเมิน ___________________________</p>
                <p className="text-[11px] text-neutral-500 mt-1">( คะแนนส่วนบุคคล: _____ / 10 คะแนน )</p>
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'setup' && (
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
          <SqlServerPresentationGuide />
        </section>
      )}
    </div>
  );
};
