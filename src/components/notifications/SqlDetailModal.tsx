import React, { useState } from 'react';
import { 
  X, Copy, Check, Database, Terminal, Table as TableIcon, 
  CheckCircle2, AlertCircle, Clock, ShieldCheck, RefreshCw, 
  Search, ArrowRight, Layers
} from 'lucide-react';
import { useSqlNotification } from '../../context/SqlNotificationContext';

export const SqlDetailModal: React.FC = () => {
  const { activeModalLog, tableSnapshot, closeDetail } = useSqlNotification();
  const [activeTab, setActiveTab] = useState<'sql' | 'table' | 'log'>('sql');
  const [copied, setCopied] = useState(false);
  const [dialectTab, setDialectTab] = useState<'sqlite' | 'mssql'>('sqlite');
  const [tableSearch, setTableSearch] = useState('');

  if (!activeModalLog) return null;

  const isSuccess = activeModalLog.success;
  const isError = !isSuccess;

  const mssqlCode = activeModalLog.mssqlEquivalent || activeModalLog.sql
    .replace(/FROM (\w+)/gi, 'FROM dbo.$1')
    .replace(/INTO (\w+)/gi, 'INTO dbo.$1')
    .replace(/UPDATE (\w+)/gi, 'UPDATE dbo.$1');

  const displayedSql = dialectTab === 'sqlite' ? activeModalLog.sql : mssqlCode;

  const handleCopy = () => {
    navigator.clipboard.writeText(displayedSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Filter snapshot rows if user searches
  const filteredRows = tableSnapshot?.rows.filter(row => {
    if (!tableSearch) return true;
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(tableSearch.toLowerCase())
    );
  }) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="max-w-4xl w-full max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold uppercase tracking-wider ${
                activeModalLog.operation === 'INSERT' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300' :
                activeModalLog.operation === 'UPDATE' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300' :
                activeModalLog.operation === 'DELETE' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300' :
                'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300'
              }`}>
                {activeModalLog.operation}
              </span>

              {isSuccess ? (
                <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  สำเร็จ (Execution Succeeded)
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  ผิดพลาด (Execution Failed)
                </span>
              )}

              {activeModalLog.targetTable && (
                <span className="text-xs text-slate-500 font-mono">
                  · ตาราง {activeModalLog.targetTable}
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1">
              {activeModalLog.actionTitle || `SQL Operation: ${activeModalLog.operation}`}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              เวลาประมวลผล: <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">{activeModalLog.durationMs} ms</span>
              {' '}· กระทบ: <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">{activeModalLog.rowsAffected} แถว</span>
              {' '}· ประทับเวลา: <span className="font-mono tabular-nums">{new Date(activeModalLog.timestamp).toLocaleTimeString('th-TH')}</span>
            </p>
          </div>

          <button
            onClick={closeDetail}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-slate-200 dark:border-slate-800 px-4 bg-white dark:bg-slate-900 gap-2">
          <button
            onClick={() => setActiveTab('sql')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'sql'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>1. คำสั่ง SQL ที่ใช้ (Query & Params)</span>
          </button>

          <button
            onClick={() => setActiveTab('table')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'table'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
            }`}
          >
            <TableIcon className="w-4 h-4" />
            <span>2. ตารางปัจจุบันหลังเปลี่ยนแปลง (Live Snapshot)</span>
            {tableSnapshot && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                {tableSnapshot.tableName}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('log')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'log'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>3. Execution Log & Constraint Inspector</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* TAB 1: SQL & PARAMS */}
          {activeTab === 'sql' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    onClick={() => setDialectTab('sqlite')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      dialectTab === 'sqlite'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    SQLite / D1 (ที่รันจริงในระบบ)
                  </button>
                  <button
                    onClick={() => setDialectTab('mssql')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      dialectTab === 'mssql'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Microsoft SQL Server (T-SQL ใน SSMS)
                  </button>
                </div>

                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอก SQL'}</span>
                </button>
              </div>

              {/* Code display */}
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#0F172A] p-4 text-emerald-400 font-mono text-xs sm:text-sm leading-relaxed shadow-inner">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 text-[11px] text-slate-400 font-mono">
                  <span>{dialectTab === 'sqlite' ? 'Dialect: SQLite 3 / D1' : 'Dialect: MS SQL Server T-SQL (SnackShopDB)'}</span>
                  <span className="text-slate-500">Duration: {activeModalLog.durationMs}ms</span>
                </div>
                <pre className="whitespace-pre-wrap overflow-x-auto text-emerald-300 selection:bg-emerald-800">
                  {displayedSql}
                </pre>
              </div>

              {/* Parameters list */}
              {activeModalLog.parameters && activeModalLog.parameters.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-500" />
                    <span>Parameters ที่ส่งเข้าไปประมวลผล (Prepared Statement Parameters):</span>
                  </h4>
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="py-2 px-3 w-16">Index</th>
                          <th className="py-2 px-3">Value</th>
                          <th className="py-2 px-3 w-28">Type</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                        {activeModalLog.parameters.map((param, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                            <td className="py-2 px-3 text-slate-400 font-mono">?{idx + 1}</td>
                            <td className="py-2 px-3 font-semibold text-blue-600 dark:text-blue-400">
                              {param === null ? 'NULL' : typeof param === 'object' ? JSON.stringify(param) : String(param)}
                            </td>
                            <td className="py-2 px-3 text-slate-400 text-[11px]">{typeof param}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Error message block if any */}
              {activeModalLog.errorMessage && (
                <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-xs">
                  <div className="font-semibold flex items-center gap-1.5 mb-1">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Database Engine Constraint / Error:</span>
                  </div>
                  <p className="font-mono text-[11px] mt-0.5">{activeModalLog.errorMessage}</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LIVE TABLE SNAPSHOT */}
          {activeTab === 'table' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                      {tableSnapshot?.tableName || 'TABLE'}
                    </h4>
                    <span className="text-xs text-slate-500">
                      (จำนวนทั้งหมด: {tableSnapshot?.totalCount || 0} แถวในฐานข้อมูล)
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    แถวที่ถูกเน้นสีเขียวคือแถวที่เพิ่งได้รับการเปลี่ยนแปลงหรือเพิ่มเข้ามา
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="ค้นหาในตาราง..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {tableSnapshot?.loading ? (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                  <span className="text-xs">กำลังโหลดสภาพตารางปัจจุบันจากฐานข้อมูล...</span>
                </div>
              ) : tableSnapshot?.error ? (
                <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs">
                  {tableSnapshot.error}
                </div>
              ) : !tableSnapshot || tableSnapshot.rows.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs border border-dashed rounded-xl">
                  ไม่พบข้อมูลในตารางนี้ หรือตารางยังไม่มีข้อมูล
                </div>
              ) : (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto max-h-[50vh]">
                  <table className="w-full text-left text-xs font-mono border-collapse">
                    <thead className="bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3 w-10 text-center">#</th>
                        {tableSnapshot.columns.map((col) => (
                          <th key={col} className="py-2.5 px-3 font-semibold uppercase text-[11px] whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                        <th className="py-2.5 px-3 w-28 text-right">สถานะแถว</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                      {filteredRows.map((row, idx) => {
                        const isTargetRow = 
                          tableSnapshot.targetId && 
                          Object.values(row).some(v => String(v).toUpperCase() === String(tableSnapshot.targetId).toUpperCase());

                        return (
                          <tr
                            key={idx}
                            className={`transition-colors ${
                              isTargetRow
                                ? 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-medium'
                                : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="py-2 px-3 text-center text-slate-400 text-[10px]">
                              {idx + 1}
                            </td>
                            {tableSnapshot.columns.map((col) => (
                              <td key={col} className="py-2 px-3 whitespace-nowrap tabular-nums">
                                {row[col] === null ? (
                                  <span className="text-slate-400 italic">NULL</span>
                                ) : (
                                  String(row[col])
                                )}
                              </td>
                            ))}
                            <td className="py-2 px-3 text-right">
                              {isTargetRow ? (
                                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-600 text-white font-sans font-semibold">
                                  <Check className="w-3 h-3" />
                                  แถวที่เปลี่ยน
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400 font-sans">
                                  เดิม
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DBMS LOG & CONSTRAINTS */}
          {activeTab === 'log' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-1.5">
                  <div className="text-slate-400 text-[11px] font-mono">Log Transaction ID</div>
                  <div className="font-mono font-bold text-slate-900 dark:text-white">{activeModalLog.id}</div>
                  <div className="text-[11px] text-slate-500">Engine: Better-SQLite3 (WAL Mode + Foreign Keys ON)</div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-1.5">
                  <div className="text-slate-400 text-[11px] font-mono">Execution Performance</div>
                  <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {activeModalLog.durationMs} ms
                  </div>
                  <div className="text-[11px] text-slate-500">Rows affected: {activeModalLog.rowsAffected}</div>
                </div>
              </div>

              {/* Relational Integrity Checklist */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>การตรวจสอบเงื่อนไขความถูกต้องของฐานข้อมูล (CS430 Relational Constraints):</span>
                </h4>

                <div className="space-y-2">
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">1. Entity Integrity (Primary Key Uniqueness)</div>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        ตรวจสอบค่า Primary Key ไม่ซ้ำซ้อนในระบบ และไม่เป็นค่าว่าง (NOT NULL)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">2. Referential Integrity (Foreign Key Constraints)</div>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        บังคับความสัมพันธ์ตาม Peter Chen Conceptual ER Diagram (เช่น สินค้าต้องมี Supplier และ Category ที่มีอยู่จริง)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">3. Domain Integrity (CHECK Constraints)</div>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        ตรวจสอบเงื่อนไข &quot;stock_qty &gt;= 0&quot; และ &quot;unit_price &gt;= 0&quot; ป้องกันสต็อกติดลบและการป้อนราคาที่ไม่สมเหตุผล
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data readback */}
              {activeModalLog.dataReadback && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-slate-700 dark:text-slate-300">
                    ข้อมูลแถวที่บันทึกสำเร็จ (Fresh DB Readback):
                  </div>
                  <pre className="p-3 rounded-xl bg-slate-900 text-slate-300 font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(activeModalLog.dataReadback, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 font-mono">
            CS430 Database Management Systems · Live DBMS Inspector
          </div>
          <button
            onClick={closeDetail}
            className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
