import React, { useState, useEffect } from 'react';
import {
  Database, RefreshCw, CheckCircle2, AlertCircle, Play,
  Search, Plus, Edit3, Trash2, ShieldAlert, Table, Code,
  Server, Cpu, Layers
} from 'lucide-react';
import { DbHealth, SqlLog, Product, Supplier, Category } from '../../types';
import { apiClient } from '../../services/apiClient';
import { SqlInspector } from './SqlInspector';
import { ArchitectureFlow } from './ArchitectureFlow';
import { InstructorDemo } from './InstructorDemo';
import { DialectComparison } from './DialectComparison';

export const DbmsLabView: React.FC = () => {
  const [dbHealth, setDbHealth] = useState<DbHealth | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [activeTab, setActiveTab] = useState<'CONNECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'SELECT'>('CONNECT');
  const [currentSqlLog, setCurrentSqlLog] = useState<SqlLog | null>(null);

  // Common datasets for form choices
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Operation specific inputs
  const [insertData, setInsertData] = useState({
    product_id: 'PRD-999',
    product_name: 'ขนมทดลองระบบ DBMS Lab',
    unit_price: 35.0,
    stock_qty: 50,
    reorder_point: 10,
    supplier_id: 'SUP-01',
    category_id: 'CAT-01'
  });

  const [updateData, setUpdateData] = useState({
    product_id: 'PRD-001',
    product_name: 'เลย์ มันฝรั่งทอดกรอบ รสคลาสสิค 50g (ปรับปรุง)',
    unit_price: 26.0
  });

  const [deleteData, setDeleteData] = useState({
    product_id: 'PRD-999'
  });

  const [selectData, setSelectData] = useState({
    search: '',
    limit: 5
  });

  // Table Inspector state
  const [inspectorTable, setInspectorTable] = useState<string>('PRODUCT');
  const [tableData, setTableData] = useState<any>(null);
  const [loadingTable, setLoadingTable] = useState(false);

  const [runningOp, setRunningOp] = useState(false);

  const loadInitialData = async () => {
    try {
      const [health, prods, sups, cats] = await Promise.all([
        apiClient.getHealth(),
        apiClient.getProducts(),
        apiClient.getSuppliers(),
        apiClient.getCategories()
      ]);
      setDbHealth(health);
      setProducts(prods);
      setSuppliers(sups);
      setCategories(cats);
      if (prods.length > 0) {
        setUpdateData({
          product_id: prods[0].product_id,
          product_name: prods[0].product_name,
          unit_price: prods[0].unit_price
        });
      }
    } catch {
      // Handled
    }
  };

  useEffect(() => {
    loadInitialData();
    loadTableRows('PRODUCT');
  }, []);

  const handleCheckConnection = async () => {
    setCheckingHealth(true);
    try {
      const res = await apiClient.runDbmsOperation('CONNECT');
      setCurrentSqlLog(res.log);
      const health = await apiClient.getHealth();
      setDbHealth(health);
    } catch (err: any) {
      setCurrentSqlLog(err.log || null);
    } finally {
      setCheckingHealth(false);
    }
  };

  const handleRunOperation = async (op: string, payload: any) => {
    setRunningOp(true);
    try {
      const res = await apiClient.runDbmsOperation(op, payload);
      setCurrentSqlLog(res.log);
      loadTableRows(inspectorTable);
      const prods = await apiClient.getProducts();
      setProducts(prods);
    } catch (err: any) {
      // In case of rejection, the error log is captured
      const logs = await apiClient.getSqlLogs();
      if (logs.length > 0) {
        setCurrentSqlLog(logs[0]);
      }
    } finally {
      setRunningOp(false);
    }
  };

  const loadTableRows = async (table: string) => {
    setLoadingTable(true);
    try {
      const res = await apiClient.getTableRows(table, 50, 0);
      setTableData(res);
    } catch {
      setTableData(null);
    } finally {
      setLoadingTable(false);
    }
  };

  const allTables = [
    'PRODUCT', 'SUPPLIER', 'CATEGORY', 'EMPLOYEE',
    'PURCHASE_ORDER', 'PURCHASE_ITEM', 'DELIVERY_NOTE',
    'SALE', 'SALE_ITEM'
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#007AFF]/10 text-[#007AFF] text-[11px] font-bold">
              CS430 Academic Centerpiece
            </span>
            <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
              ศูนย์ทดลองระบบจัดการฐานข้อมูล (DBMS Laboratory)
            </h2>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            เครื่องมือตรวจสอบคำสั่ง SQL จริง, การผูกพารามิเตอร์, Foreign Keys, และทรานแซกชันแบบสด
          </p>
        </div>

        <button
          onClick={handleCheckConnection}
          disabled={checkingHealth}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
          <span>ทดสอบเชื่อมต่อ (Ping SELECT 1)</span>
        </button>
      </div>

      {/* Top Connection Panel */}
      <div className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
        <div>
          <span className="text-[10px] text-neutral-400 font-sans block mb-0.5">สถานะการเชื่อมต่อ (Live DB)</span>
          <div className="flex items-center gap-1.5 font-bold text-neutral-900 dark:text-white">
            <span className="w-2 h-2 rounded-full bg-[#34C759]" />
            <span>{dbHealth?.connected ? 'CONNECTED (Live)' : 'DISCONNECTED'}</span>
          </div>
        </div>

        <div>
          <span className="text-[10px] text-neutral-400 font-sans block mb-0.5">เครื่องยนต์ฐานข้อมูล (DBMS Engine)</span>
          <div className="font-semibold text-neutral-800 dark:text-neutral-200 truncate">
            {dbHealth?.engine || 'SQLite 3 (D1 Dialect)'}
          </div>
        </div>

        <div>
          <span className="text-[10px] text-neutral-400 font-sans block mb-0.5">ฐานข้อมูลสัมพันธ์ (Database Name)</span>
          <div className="font-semibold text-[#007AFF] truncate">
            {dbHealth?.database || 'SnackShopDB'}
          </div>
        </div>

        <div>
          <span className="text-[10px] text-neutral-400 font-sans block mb-0.5">การบังคับ Foreign Keys (PRAGMA)</span>
          <div className="font-bold text-[#34C759]">
            {dbHealth?.foreignKeysEnforced ? 'ENFORCED (PRAGMA=1)' : 'OFF'}
          </div>
        </div>
      </div>

      {/* Section: 5 Operations Playground & SQL Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 5 Operations Tabs & Interactive Form (6 cols) */}
        <div className="lg:col-span-6 p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                ทดลองคำสั่ง 5 การทำงานหลัก (Five Real Operations)
              </h3>
              <p className="text-[11px] text-neutral-500">
                เลือกการทำงานเพื่อสร้าง SQL จริงและสังเกตพฤติกรรมของ DBMS
              </p>
            </div>
          </div>

          {/* Operation Selector Tabs */}
          <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs font-mono font-medium">
            {(['CONNECT', 'INSERT', 'UPDATE', 'DELETE', 'SELECT'] as const).map((op) => (
              <button
                key={op}
                onClick={() => setActiveTab(op)}
                className={`py-1.5 rounded-lg transition-colors ${
                  activeTab === op
                    ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs font-bold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
                }`}
              >
                {op}
              </button>
            ))}
          </div>

          {/* Tab 1: CONNECT */}
          {activeTab === 'CONNECT' && (
            <div className="space-y-3 text-xs">
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-[11px]">
                การทำงาน <strong>CONNECT</strong> ดำเนินการทดสอบการเชื่อมต่อระดับเซิร์ฟเวอร์ด้วยคำสั่ง <code>SELECT 1 AS is_alive</code> และตรวจสอบการเปิดใช้งาน <code>PRAGMA foreign_keys = ON;</code> บน SQLite / Cloudflare D1
              </p>
              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 font-mono text-[11px] space-y-1">
                <div>สถานะ: <span className="text-[#34C759] font-bold">เชื่อมต่อพร้อมใช้งาน</span></div>
                <div>เวลาตอบสนอง: <span className="text-neutral-700 dark:text-neutral-300">{dbHealth?.durationMs || 1.2}ms</span></div>
                <div>เซิร์ฟเวอร์ Node/Express: <span className="text-neutral-700 dark:text-neutral-300">Port 3000 (HTTPS Enabled)</span></div>
              </div>
              <button
                disabled={runningOp}
                onClick={handleCheckConnection}
                className="w-full py-2.5 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>รันคำสั่งทดสอบ CONNECT เดี๋ยวนี้</span>
              </button>
            </div>
          )}

          {/* Tab 2: INSERT */}
          {activeTab === 'INSERT' && (
            <div className="space-y-3 text-xs">
              <p className="text-neutral-600 dark:text-neutral-400 text-[11px]">
                สร้างแถวใหม่ในตาราง <code>PRODUCT</code> โดยระบุ Foreign Key ที่ถูกต้องไปยัง <code>SUPPLIER</code> และ <code>CATEGORY</code>
              </p>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-neutral-500 font-medium block mb-1">รหัสสินค้า (PK)</label>
                  <input
                    type="text"
                    value={insertData.product_id}
                    onChange={(e) => setInsertData({ ...insertData, product_id: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-500 font-medium block mb-1">ราคาขาย (฿)</label>
                  <input
                    type="number"
                    value={insertData.unit_price}
                    onChange={(e) => setInsertData({ ...insertData, unit_price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-neutral-500 font-medium block mb-1">ชื่อสินค้า (product_name)</label>
                <input
                  type="text"
                  value={insertData.product_name}
                  onChange={(e) => setInsertData({ ...insertData, product_name: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-neutral-500 font-medium block mb-1">ผู้จัดจำหน่าย (FK)</label>
                  <select
                    value={insertData.supplier_id}
                    onChange={(e) => setInsertData({ ...insertData, supplier_id: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs"
                  >
                    {suppliers.map(s => <option key={s.supplier_id} value={s.supplier_id}>{s.supplier_id} - {s.supplier_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-neutral-500 font-medium block mb-1">หมวดหมู่ (FK)</label>
                  <select
                    value={insertData.category_id}
                    onChange={(e) => setInsertData({ ...insertData, category_id: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs"
                  >
                    {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.category_id} - {c.category_name}</option>)}
                  </select>
                </div>
              </div>

              <button
                disabled={runningOp}
                onClick={() => handleRunOperation('INSERT', insertData)}
                className="w-full py-2.5 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>รันคำสั่ง INSERT INTO PRODUCT</span>
              </button>
            </div>
          )}

          {/* Tab 3: UPDATE */}
          {activeTab === 'UPDATE' && (
            <div className="space-y-3 text-xs">
              <p className="text-neutral-600 dark:text-neutral-400 text-[11px]">
                แก้ไขราคาหรือชื่อสินค้าในตาราง <code>PRODUCT</code> โดยใช้ Parameterized UPDATE Statement
              </p>

              <div>
                <label className="text-[11px] text-neutral-500 font-medium block mb-1">เลือกสินค้าที่จะแก้ไข (WHERE product_id = ?)</label>
                <select
                  value={updateData.product_id}
                  onChange={(e) => {
                    const prod = products.find(p => p.product_id === e.target.value);
                    if (prod) {
                      setUpdateData({
                        product_id: prod.product_id,
                        product_name: prod.product_name,
                        unit_price: prod.unit_price
                      });
                    }
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs"
                >
                  {products.map(p => <option key={p.product_id} value={p.product_id}>{p.product_id} - {p.product_name} (฿{p.unit_price})</option>)}
                </select>
              </div>

              <div>
                <label className="text-[11px] text-neutral-500 font-medium block mb-1">ชื่อสินค้าใหม่</label>
                <input
                  type="text"
                  value={updateData.product_name}
                  onChange={(e) => setUpdateData({ ...updateData, product_name: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] text-neutral-500 font-medium block mb-1">ราคาขายใหม่ (unit_price)</label>
                <input
                  type="number"
                  step="0.5"
                  value={updateData.unit_price}
                  onChange={(e) => setUpdateData({ ...updateData, unit_price: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 font-mono text-xs"
                />
              </div>

              <button
                disabled={runningOp}
                onClick={() => handleRunOperation('UPDATE', updateData)}
                className="w-full py-2.5 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>รันคำสั่ง UPDATE PRODUCT</span>
              </button>
            </div>
          )}

          {/* Tab 4: DELETE */}
          {activeTab === 'DELETE' && (
            <div className="space-y-3 text-xs">
              <p className="text-neutral-600 dark:text-neutral-400 text-[11px]">
                ลบระเบียนสินค้า โดยทดสอบได้ 2 กรณี: ลบสินค้าที่ไม่มีประวัติ (สำเร็จ) หรือ ลบสินค้าที่มีการอ้างอิง FK (ถูกบล็อกเพื่อรักษา Referential Integrity)
              </p>

              <div>
                <label className="text-[11px] text-neutral-500 font-medium block mb-1">ระบุรหัสสินค้าที่ต้องการลบ</label>
                <input
                  type="text"
                  value={deleteData.product_id}
                  onChange={(e) => setDeleteData({ product_id: e.target.value })}
                  placeholder="เช่น PRD-999 หรือ PRD-001"
                  className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 font-mono text-xs"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteData({ product_id: 'PRD-999' })}
                  className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[11px] text-neutral-600 dark:text-neutral-300"
                >
                  เลือก PRD-999 (สินค้าทดสอบที่ลบได้)
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteData({ product_id: 'PRD-001' })}
                  className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[11px] text-red-600 dark:text-red-400"
                >
                  เลือก PRD-001 (ทดสอบถูก FK บล็อก)
                </button>
              </div>

              <button
                disabled={runningOp}
                onClick={() => handleRunOperation('DELETE', deleteData)}
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>รันคำสั่ง DELETE FROM PRODUCT</span>
              </button>
            </div>
          )}

          {/* Tab 5: SELECT */}
          {activeTab === 'SELECT' && (
            <div className="space-y-3 text-xs">
              <p className="text-neutral-600 dark:text-neutral-400 text-[11px]">
                รันคำสั่ง SELECT ค้นหาสินค้า พร้อม <code>JOIN CATEGORY</code> และ <code>JOIN SUPPLIER</code> พร้อมเงื่อนไข <code>WHERE</code> และ <code>LIMIT</code>
              </p>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-[11px] text-neutral-500 font-medium block mb-1">คำค้นหา (WHERE LIKE ?)</label>
                  <input
                    type="text"
                    value={selectData.search}
                    onChange={(e) => setSelectData({ ...selectData, search: e.target.value })}
                    placeholder="เช่น เลย์, ชาเขียว..."
                    className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-500 font-medium block mb-1">จำกัด (LIMIT)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={selectData.limit}
                    onChange={(e) => setSelectData({ ...selectData, limit: parseInt(e.target.value, 10) || 5 })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 font-mono text-xs"
                  />
                </div>
              </div>

              <button
                disabled={runningOp}
                onClick={() => handleRunOperation('SELECT', selectData)}
                className="w-full py-2.5 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Search className="w-3.5 h-3.5" />
                <span>รันคำสั่ง SELECT WITH JOIN</span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Real SQL Inspector Panel (6 cols) */}
        <div className="lg:col-span-6">
          <SqlInspector
            log={currentSqlLog}
            notes="ทุกคำสั่งส่งผ่าน Prepared Statement และถูกประมวลผลโดย SQLite/D1 Relational Engine บนเซิร์ฟเวอร์จริง โดยมีการผูกพารามิเตอร์แบบ Type-safe"
          />
        </div>
      </div>

      {/* Visual Execution Pathway */}
      <ArchitectureFlow />

      {/* Database Verification Inspector: Choose table to view sanitized raw data */}
      <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              <Table className="w-4 h-4 text-[#007AFF]" />
              <span>เครื่องมือตรวจสอบตารางฐานข้อมูลจริง (Database Verification Inspector)</span>
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              ตรวจสอบข้อมูลดิบจาก 9 ตารางสัมพันธ์ในโหมด Read-Only เพื่อเทียบสถานะก่อนและหลังทำคำสั่ง
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={inspectorTable}
              onChange={(e) => {
                setInspectorTable(e.target.value);
                loadTableRows(e.target.value);
              }}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 font-mono text-xs font-semibold text-[#007AFF]"
            >
              {allTables.map(t => <option key={t} value={t}>TABLE {t}</option>)}
            </select>

            <button
              onClick={() => loadTableRows(inspectorTable)}
              className="p-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 text-neutral-600 dark:text-neutral-300"
              title="รีเฟรชตารางจาก DB"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingTable ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Raw Rows Table */}
        <div className="border border-neutral-200/80 dark:border-neutral-800 rounded-xl overflow-hidden text-xs">
          <div className="overflow-x-auto max-h-72">
            {tableData?.rows && tableData.rows.length > 0 ? (
              <table className="w-full text-left font-mono">
                <thead>
                  <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-[11px]">
                    {Object.keys(tableData.rows[0]).map((col) => (
                      <th key={col} className="py-2.5 px-3 whitespace-nowrap font-semibold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80 text-[11px]">
                  {tableData.rows.map((row: any, idx: number) => (
                    <tr key={idx} className="hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40">
                      {Object.values(row).map((val: any, colIdx: number) => (
                        <td key={colIdx} className="py-2 px-3 whitespace-nowrap text-neutral-700 dark:text-neutral-300">
                          {val === null ? <span className="text-neutral-400 italic">NULL</span> : String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-8 text-center text-xs text-neutral-400">
                ไม่มีข้อมูลในตาราง {inspectorTable}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Instructor Demonstration Suite */}
      <InstructorDemo />

      {/* SQL Dialect Comparison */}
      <DialectComparison />
    </div>
  );
};
