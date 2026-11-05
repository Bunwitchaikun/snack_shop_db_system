import React from 'react';
import { SqlLog } from '../../types';
import { CheckCircle2, AlertCircle, Clock, Database, Code, ArrowRight } from 'lucide-react';

interface SqlInspectorProps {
  log: SqlLog | null;
  title?: string;
  notes?: string;
}

export const SqlInspector: React.FC<SqlInspectorProps> = ({ log, title, notes }) => {
  if (!log) {
    return (
      <div className="p-6 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs text-center text-xs text-neutral-400">
        <Code className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#007AFF]" />
        <p className="font-medium text-neutral-600 dark:text-neutral-400">SQL Inspector (พร้อมตรวจสอบ)</p>
        <p className="text-[11px] mt-1 text-neutral-400">กดปุ่มรันคำสั่งด้านซ้าย เพื่อดู SQL, พารามิเตอร์ที่ Bind จริง และผลลัพธ์จาก DBMS</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs overflow-hidden text-xs">
      {/* Header */}
      <div className="p-4 border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {log.success ? (
            <CheckCircle2 className="w-4 h-4 text-[#34C759]" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-500" />
          )}
          <span className="font-semibold text-neutral-900 dark:text-white">
            {title || `SQL Inspector — คำสั่ง ${log.operation}`}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="px-2 py-0.5 rounded-md bg-neutral-200/70 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
            {log.dialect}
          </span>
          <span className="text-neutral-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {log.durationMs}ms
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Executed SQL Box */}
        <div>
          <div className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-1 flex items-center justify-between">
            <span>SQL STATEMENT ที่ส่งให้ DBMS ประมวลผล:</span>
            <span className="text-[10px] text-[#007AFF] font-mono">Real Prepared Statement</span>
          </div>
          <pre className="p-3 rounded-xl bg-neutral-900 text-emerald-400 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed shadow-inner">
            {log.sql}
          </pre>
        </div>

        {/* Bound Parameters */}
        {log.parameters && log.parameters.length > 0 && (
          <div>
            <div className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-1">
              BOUND PARAMETERS (พารามิเตอร์ที่ผูกค่าป้องกัน SQL Injection):
            </div>
            <pre className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 font-mono text-[11px] overflow-x-auto">
              {JSON.stringify(log.parameters, null, 2)}
            </pre>
          </div>
        )}

        {/* DBMS Execution Metrics */}
        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
          <div className="p-2 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800/80">
            <div className="text-neutral-400 font-sans text-[10px]">จำนวนแถวที่ได้รับผลกระทบ</div>
            <div className="font-bold text-neutral-900 dark:text-white mt-0.5">
              {log.rowsAffected} แถว (Rows Affected)
            </div>
          </div>
          <div className="p-2 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800/80">
            <div className="text-neutral-400 font-sans text-[10px]">สถานะการประมวลผล</div>
            <div className={`font-bold mt-0.5 ${log.success ? 'text-[#34C759]' : 'text-red-500'}`}>
              {log.success ? 'สำเร็จ (COMMIT / OK)' : 'ถูกปฏิเสธ (ROLLBACK / ERROR)'}
            </div>
          </div>
        </div>

        {/* Data Readback verification */}
        {log.dataReadback && (
          <div>
            <div className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-1 flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-[#007AFF]" />
              <span>DATA READBACK (ข้อมูลที่อ่านกลับมาจากฐานข้อมูลจริงทันที):</span>
            </div>
            <pre className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 font-mono text-[11px] overflow-x-auto max-h-40">
              {JSON.stringify(log.dataReadback, null, 2)}
            </pre>
          </div>
        )}

        {/* Error message if failed */}
        {log.errorMessage && (
          <div className="p-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 text-xs">
            <div className="font-semibold mb-0.5">ข้อความแจ้งเตือนจาก DBMS:</div>
            <div className="font-mono text-[11px]">{log.errorMessage}</div>
          </div>
        )}

        {/* Educational Note in Thai */}
        {notes && (
          <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 text-[#007AFF] dark:text-blue-300 text-[11px] leading-relaxed">
            <span className="font-semibold">หลักการทางฐานข้อมูล (CS430): </span>
            {notes}
          </div>
        )}
      </div>
    </div>
  );
};
