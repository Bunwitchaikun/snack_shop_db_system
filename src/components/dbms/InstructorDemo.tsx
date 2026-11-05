import React, { useState } from 'react';
import { Play, CheckCircle2, XCircle, Clock, RotateCcw, AlertCircle, ShieldCheck } from 'lucide-react';
import { apiClient } from '../../services/apiClient';

interface TestItem {
  id: number;
  name: string;
  category: 'CONNECT' | 'CRUD' | 'CONSTRAINTS' | 'TRANSACTIONS';
  expected: string;
  status: 'PENDING' | 'RUNNING' | 'PASS' | 'FAIL';
  actualResult?: string;
  timestamp?: string;
}

export const InstructorDemo: React.FC = () => {
  const [tests, setTests] = useState<TestItem[]>([
    {
      id: 1,
      name: 'ทดสอบการเชื่อมต่อฐานข้อมูลจริง (Connection Health Test)',
      category: 'CONNECT',
      expected: 'DBMS ตอบกลับ status 200, is_alive = 1 และส่งคืนเวลา Asia/Bangkok',
      status: 'PENDING'
    },
    {
      id: 3,
      name: 'ทดสอบ INSERT สินค้าใหม่ลงในตาราง PRODUCT และ Readback',
      category: 'CRUD',
      expected: 'บันทึกสำเร็จ รหัสไม่ซ้ำ และอ่านค่ากลับมาได้ตรงกันทุกฟิลด์ทันที',
      status: 'PENDING'
    },
    {
      id: 4,
      name: 'ทดสอบการปฏิเสธ Primary Key ซ้ำ (Duplicate PK Rejection)',
      category: 'CONSTRAINTS',
      expected: 'DBMS ต้องโยนข้อผิดพลาด UNIQUE constraint failed: PRODUCT.product_id',
      status: 'PENDING'
    },
    {
      id: 5,
      name: 'ทดสอบการปฏิเสธ Foreign Key ที่ไม่มีอยู่จริง (Invalid FK Rejection)',
      category: 'CONSTRAINTS',
      expected: 'DBMS ต้องโยนข้อผิดพลาด FOREIGN KEY constraint failed (SUP-9999 ไม่มีอยู่จริง)',
      status: 'PENDING'
    },
    {
      id: 8,
      name: 'ทดสอบความปลอดภัย Referential Integrity ป้องกันการลบข้อมูลที่ถูกอ้างอิง',
      category: 'CONSTRAINTS',
      expected: 'ไม่อนุญาตให้ลบสินค้า PRD-001 ที่มีประวัติการซื้อ/ขาย (ON DELETE RESTRICT)',
      status: 'PENDING'
    },
    {
      id: 15,
      name: 'ทดสอบความปลอดภัยการขายเมื่อสต็อกไม่เพียงพอ (Stock Check Guard)',
      category: 'TRANSACTIONS',
      expected: 'ไม่อนุญาตให้ขายสินค้าเกินกว่าสต็อกที่มีอยู่จริงในคลัง (No Negative Stock)',
      status: 'PENDING'
    },
    {
      id: 16,
      name: 'ทดสอบ Transaction Rollback เต็มรูปแบบเมื่อเกิดข้อผิดพลาดกลางคัน',
      category: 'TRANSACTIONS',
      expected: 'เมื่อคำสั่งที่ 2 เกิด Error ฐานข้อมูลต้อง ROLLBACK คืนสภาพเดิม 100% ไม่มี Dirty Write',
      status: 'PENDING'
    }
  ]);

  const [isRunningAll, setIsRunningAll] = useState(false);

  const runSingleTest = async (testId: number) => {
    setTests(prev => prev.map(t => t.id === testId ? { ...t, status: 'RUNNING' } : t));
    try {
      const res = await apiClient.runInstructorTest(testId);
      const now = new Date().toLocaleTimeString('th-TH');
      setTests(prev => prev.map(t => {
        if (t.id === testId) {
          return {
            ...t,
            status: res.pass ? 'PASS' : 'FAIL',
            actualResult: res.message || (res.pass ? 'ทดสอบผ่านตามข้อกำหนด DBMS' : res.error),
            timestamp: now
          };
        }
        return t;
      }));
    } catch (err: any) {
      setTests(prev => prev.map(t => {
        if (t.id === testId) {
          return {
            ...t,
            status: 'FAIL',
            actualResult: err.message,
            timestamp: new Date().toLocaleTimeString('th-TH')
          };
        }
        return t;
      }));
    }
  };

  const runAllTests = async () => {
    setIsRunningAll(true);
    for (const t of tests) {
      await runSingleTest(t.id);
    }
    setIsRunningAll(false);
  };

  const resetTests = () => {
    setTests(prev => prev.map(t => ({ ...t, status: 'PENDING', actualResult: undefined, timestamp: undefined })));
  };

  const passedCount = tests.filter(t => t.status === 'PASS').length;

  return (
    <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#007AFF]" />
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              โหมดนำเสนออาจารย์ผู้สอน (Instructor Demonstration Suite)
            </h3>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            รันการทดสอบข้อกำหนดทางวิชาการ CS430 กับฐานข้อมูลจริง และบันทึกหลักฐานผลลัพธ์
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-neutral-700 dark:text-neutral-300">
            ผ่าน {passedCount} / {tests.length}
          </span>
          <button
            onClick={resetTests}
            className="p-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 text-neutral-500"
            title="รีเซ็ตผลการทดสอบ"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            disabled={isRunningAll}
            onClick={runAllTests}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] disabled:opacity-50 text-white font-semibold text-xs shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>{isRunningAll ? 'กำลังรันการทดสอบ...' : 'รันการทดสอบทั้งหมด'}</span>
          </button>
        </div>
      </div>

      {/* Tests Table */}
      <div className="divide-y divide-neutral-100 dark:divide-neutral-800/80 border border-neutral-200/80 dark:border-neutral-800 rounded-xl overflow-hidden">
        {tests.map((test) => (
          <div key={test.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-neutral-50/60 dark:hover:bg-neutral-800/30">
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold text-neutral-400">#{test.id}</span>
                <span className="font-semibold text-neutral-900 dark:text-white">{test.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
                  {test.category}
                </span>
              </div>
              <div className="text-[11px] text-neutral-500">
                <span className="font-medium text-neutral-600 dark:text-neutral-400">ผลที่คาดหวัง: </span>
                {test.expected}
              </div>
              {test.actualResult && (
                <div className={`text-[11px] font-mono ${test.status === 'PASS' ? 'text-[#34C759]' : 'text-red-500'}`}>
                  <span>ผลลัพธ์จริง: </span>{test.actualResult} {test.timestamp && `(${test.timestamp})`}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {test.status === 'PASS' && (
                <div className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>PASS</span>
                </div>
              )}
              {test.status === 'FAIL' && (
                <div className="flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
                  <XCircle className="w-4 h-4" />
                  <span>FAIL</span>
                </div>
              )}
              {test.status === 'RUNNING' && (
                <div className="flex items-center gap-1 text-neutral-400">
                  <Clock className="w-4 h-4 animate-spin text-[#007AFF]" />
                  <span>กำลังทดสอบ...</span>
                </div>
              )}

              <button
                disabled={test.status === 'RUNNING'}
                onClick={() => runSingleTest(test.id)}
                className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-[11px] font-medium"
              >
                รันข้อนี้
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
