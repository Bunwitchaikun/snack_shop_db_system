import React, { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Database, RefreshCw, Server, X } from 'lucide-react';
import type { DbHealth } from '../../types';

interface MssqlMigrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const envExample = `DB_SERVER="localhost\\SQLEXPRESS"
DB_NAME="SnackShopDB"
DB_AUTH="windows"
DB_ODBC_DRIVER="ODBC Driver 18 for SQL Server"
DB_ENCRYPT="false"
DB_TRUST_SERVER_CERTIFICATE="true"`;

export const MssqlMigrationModal: React.FC<MssqlMigrationModalProps> = ({ isOpen, onClose }) => {
  const [health, setHealth] = useState<DbHealth | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const checkConnection = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/health');
      setHealth(await response.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) void checkConnection();
  }, [isOpen]);

  if (!isOpen) return null;

  const copyConfig = async () => {
    await navigator.clipboard.writeText(envExample);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-neutral-800 dark:bg-[#1C1C1E]">
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#007AFF] dark:bg-blue-950">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Microsoft SQL Server Connection</h3>
              <p className="mt-0.5 text-xs text-neutral-500">การเชื่อมต่อจริงของ Snack Shop API กับฐานข้อมูลที่เปิดดูผ่าน SSMS</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          <div className={`rounded-xl border p-4 ${health?.connected ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30' : 'border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900'}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-white">
                {health?.connected ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Server className="h-5 w-5 text-neutral-500" />}
                <span>{health?.connected ? 'CONNECTED (Live)' : 'กำลังตรวจสอบการเชื่อมต่อ...'}</span>
              </div>
              <button onClick={checkConnection} disabled={loading} className="rounded-lg border border-neutral-200 bg-white p-2 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {health && (
              <dl className="mt-3 grid grid-cols-[110px_1fr] gap-x-3 gap-y-1.5 text-[11px]">
                <dt className="text-neutral-500">Engine</dt><dd className="font-medium">{health.engine}</dd>
                <dt className="text-neutral-500">Database</dt><dd className="font-mono">{health.database}</dd>
                <dt className="text-neutral-500">Authentication</dt><dd>{health.externalMssqlStatus}</dd>
                <dt className="text-neutral-500">Products</dt><dd>{health.tableCounts?.products ?? 0} records</dd>
              </dl>
            )}
          </div>

          <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold text-neutral-900 dark:text-white">Local environment configuration</span>
              <button onClick={copyConfig} className="flex items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1 dark:border-neutral-700">
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-neutral-950 p-3 font-mono text-[11px] leading-relaxed text-sky-300">{envExample}</pre>
          </div>

          <div className="rounded-xl border border-neutral-200 p-4 leading-relaxed text-neutral-600 dark:border-neutral-800 dark:text-neutral-300">
            <div className="mb-1 font-semibold text-neutral-900 dark:text-white">เปิดดูใน SSMS</div>
            เชื่อมต่อ Server name <code className="rounded bg-neutral-100 px-1 dark:bg-neutral-800">localhost\SQLEXPRESS</code> ด้วย Windows Authentication จากนั้นเปิด Databases → <code className="rounded bg-neutral-100 px-1 dark:bg-neutral-800">SnackShopDB</code> → Tables
          </div>
        </div>
      </div>
    </div>
  );
};
