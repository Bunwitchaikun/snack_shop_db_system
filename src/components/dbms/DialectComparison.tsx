import React, { useState } from 'react';
import { Code, Check, Copy } from 'lucide-react';
import { getDialectComparison } from '../../utils/dbLogic';

export const DialectComparison: React.FC = () => {
  const [selectedOp, setSelectedOp] = useState<'INSERT' | 'UPDATE' | 'DELETE' | 'SELECT' | 'TRANSACTION'>('INSERT');
  const [copied, setCopied] = useState<string | null>(null);

  const comp = getDialectComparison(selectedOp);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
            เปรียบเทียบคำสั่ง SQL Dialect: SQLite (D1) เทียบกับ Microsoft SQL Server (T-SQL)
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            ความแตกต่างของไวยากรณ์ พารามิเตอร์ และการจัดการทรานแซกชันระหว่างทั้งสองระบบ
          </p>
        </div>

        <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl text-xs">
          {(['INSERT', 'UPDATE', 'DELETE', 'SELECT', 'TRANSACTION'] as const).map((op) => (
            <button
              key={op}
              onClick={() => setSelectedOp(op)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                selectedOp === op
                  ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {op}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* SQLite / D1 Code */}
        <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 overflow-hidden text-xs">
          <div className="p-2.5 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
            <span className="font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#007AFF]" />
              SQLite 3 / Cloudflare D1 (ตัวอย่างสำหรับเปรียบเทียบ)
            </span>
            <button
              onClick={() => handleCopy(comp.sqlite, 'sqlite')}
              className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-400"
              title="คัดลอกโค้ด"
            >
              {copied === 'sqlite' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <pre className="p-3 bg-neutral-900 text-neutral-200 font-mono text-[11px] overflow-x-auto min-h-[140px] leading-relaxed">
            {comp.sqlite}
          </pre>
        </div>

        {/* T-SQL Microsoft SQL Server Code */}
        <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 overflow-hidden text-xs">
          <div className="p-2.5 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
            <span className="font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              Microsoft SQL Server (ระบบที่ใช้งานจริง / เปิดดูผ่าน SSMS)
            </span>
            <button
              onClick={() => handleCopy(comp.tsql, 'tsql')}
              className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-400"
              title="คัดลอกโค้ด"
            >
              {copied === 'tsql' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <pre className="p-3 bg-neutral-900 text-sky-300 font-mono text-[11px] overflow-x-auto min-h-[140px] leading-relaxed">
            {comp.tsql}
          </pre>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-100 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 text-xs leading-relaxed">
        <span className="font-semibold text-neutral-800 dark:text-neutral-200">ข้อสังเกตทางเทคนิค: </span>
        {comp.notes}
      </div>
    </div>
  );
};
