import React, { useState, useEffect } from 'react';
import { Network, Database, Key, Table, FileSpreadsheet, ArrowRight, RefreshCw, CheckCircle2, ShieldCheck, Eye, Layers } from 'lucide-react';
import { ChenErDiagram } from './ChenErDiagram';
import { apiClient } from '../../services/apiClient';
import { DataDictionaryTable } from '../../types';

export const DatabaseStructureView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chen' | 'relational' | 'dictionary'>('relational');
  const [dictionary, setDictionary] = useState<DataDictionaryTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tableData, setTableData] = useState<{ rows: any[]; totalCount: number } | null>(null);
  const [loadingRows, setLoadingRows] = useState(false);

  useEffect(() => {
    const fetchDict = async () => {
      setLoading(true);
      try {
        const data = await apiClient.getDataDictionary();
        setDictionary(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDict();
  }, []);

  const handleSelectTable = async (tableName: string) => {
    setSelectedTable(tableName);
    setLoadingRows(true);
    try {
      const res = await apiClient.getTableRows(tableName, 25, 0);
      setTableData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRows(false);
    }
  };

  // 10 Tables Schema definitions exactly matching Image 2
  const relationalSchemaColumns = [
    // Column 1
    [
      {
        name: 'SUPPLIER',
        thaiName: 'บริษัทขายส่ง',
        isComposite: false,
        columns: [
          { name: 'supplier_id', tag: 'PK', tagColor: 'cyan' },
          { name: 'supplier_name', tag: null },
          { name: 'address', tag: null },
          { name: 'phone', tag: null }
        ]
      },
      {
        name: 'PRODUCT',
        thaiName: 'สินค้า',
        isComposite: false,
        columns: [
          { name: 'product_id', tag: 'PK', tagColor: 'cyan' },
          { name: 'product_name', tag: null },
          { name: 'stock_qty', tag: null },
          { name: 'unit_price', tag: null },
          { name: 'reorder_point', tag: null },
          { name: 'supplier_id', tag: 'FK', tagColor: 'red' },
          { name: 'category_id', tag: 'FK', tagColor: 'red' }
        ]
      },
      {
        name: 'PURCHASE_ORDER',
        thaiName: 'ใบสั่งซื้อสินค้า',
        isComposite: false,
        columns: [
          { name: 'purchase_id', tag: 'PK', tagColor: 'cyan' },
          { name: 'purchase_date', tag: null },
          { name: 'supplier_id', tag: 'FK', tagColor: 'red' },
          { name: 'employee_id', tag: 'FK', tagColor: 'red' }
        ]
      },
      {
        name: 'PURCHASING',
        thaiName: 'การจัดซื้อ',
        isComposite: true,
        columns: [
          { name: 'product_id', tag: 'PK / FK', tagColor: 'orange' },
          { name: 'purchase_id', tag: 'PK / FK', tagColor: 'orange' },
          { name: 'quantity_ordered', tag: null }
        ]
      }
    ],

    // Column 2
    [
      {
        name: 'DELIVERY_NOTE',
        thaiName: 'ใบส่งสินค้า',
        isComposite: false,
        columns: [
          { name: 'delivery_no', tag: 'PK', tagColor: 'cyan' },
          { name: 'delivery_date', tag: null },
          { name: 'supplier_id', tag: 'FK', tagColor: 'red' },
          { name: 'purchase_id', tag: 'FK / UNIQUE', tagColor: 'red' }
        ]
      },
      {
        name: 'SHIPPING',
        thaiName: 'การส่ง',
        isComposite: true,
        columns: [
          { name: 'delivery_no', tag: 'PK / FK', tagColor: 'orange' },
          { name: 'product_id', tag: 'PK / FK', tagColor: 'orange' },
          { name: 'wholesale_unit_price', tag: null }
        ]
      },
      {
        name: 'RECEIPT',
        thaiName: 'ใบเสร็จรับเงิน',
        isComposite: false,
        columns: [
          { name: 'receipt_no', tag: 'PK', tagColor: 'cyan' },
          { name: 'receipt_date', tag: null },
          { name: 'employee_id', tag: 'FK', tagColor: 'red' }
        ]
      },
      {
        name: 'SALES',
        thaiName: 'การขาย',
        isComposite: true,
        columns: [
          { name: 'receipt_no', tag: 'PK / FK', tagColor: 'orange' },
          { name: 'product_id', tag: 'PK / FK', tagColor: 'orange' },
          { name: 'quantity_sold', tag: null },
          { name: 'sale_unit_price', tag: null }
        ]
      }
    ],

    // Column 3
    [
      {
        name: 'CATEGORY',
        thaiName: 'ประเภทสินค้า',
        isComposite: false,
        columns: [
          { name: 'category_id', tag: 'PK', tagColor: 'cyan' },
          { name: 'category_name', tag: null }
        ]
      },
      {
        name: 'EMPLOYEE',
        thaiName: 'พนักงาน',
        isComposite: false,
        columns: [
          { name: 'employee_id', tag: 'PK', tagColor: 'cyan' },
          { name: 'employee_name', tag: null },
          { name: 'phone', tag: null }
        ]
      }
    ]
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#007AFF]/10 text-[#007AFF] text-[11px] font-bold">
              CS430 Database Management Systems
            </span>
            <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
              โครงสร้างฐานข้อมูลและตารางจริง (10 Tables Relational Schema)
            </h2>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            สอดคล้องกับภาพ Peter Chen ER Diagram และการแปลงตาราง (PK/FK) ในรายงานฉบับสมบูรณ์ มหาวิทยาลัยกรุงเทพ
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs">
          <button
            onClick={() => setActiveTab('relational')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'relational'
                ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            การแปลงตารางจริง (PK/FK)
          </button>
          <button
            onClick={() => setActiveTab('chen')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'chen'
                ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            Peter Chen ER Diagram
          </button>
          <button
            onClick={() => setActiveTab('dictionary')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'dictionary'
                ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            Data Dictionary (10 ตาราง)
          </button>
        </div>
      </div>

      {/* Tab 1: Exact Relational Tables Layout from Image 2 */}
      {activeTab === 'relational' && (
        <div className="space-y-6">
          {/* Main Dark Container matching Image 2 */}
          <div className="p-6 md:p-8 rounded-2xl bg-[#0D0F13] border border-neutral-800 text-neutral-200 shadow-2xl overflow-x-auto">
            {/* Header info bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-neutral-800/80 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-sm font-bold text-white tracking-wide">
                  RELATIONAL SCHEMA (การแปลงจาก Peter Chen ER สู่ 10 ตารางจริง)
                </span>
              </div>

              {/* Legend matching Image 2 */}
              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="text-cyan-400 font-bold">PK</span>
                  <span className="text-neutral-400 text-[11px]">= Primary Key</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-red-400 font-bold">FK</span>
                  <span className="text-neutral-400 text-[11px]">= Foreign Key</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-orange-400 font-bold">PK / FK</span>
                  <span className="text-neutral-400 text-[11px]">= Composite Entity Key</span>
                </div>
              </div>
            </div>

            {/* 3-Column Layout from Image 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-w-[900px]">
              {relationalSchemaColumns.map((colTables, colIdx) => (
                <div key={colIdx} className="space-y-7">
                  {colTables.map((tbl) => (
                    <div
                      key={tbl.name}
                      onClick={() => handleSelectTable(tbl.name)}
                      className={`group cursor-pointer p-2.5 rounded-xl transition-all border ${
                        selectedTable === tbl.name
                          ? 'border-cyan-500/80 bg-neutral-900/90 ring-1 ring-cyan-500/50'
                          : 'border-transparent hover:border-neutral-800 hover:bg-neutral-900/40'
                      }`}
                    >
                      {/* Table Title with brown square bullet */}
                      <div className="flex items-center gap-2 mb-2 font-sans">
                        <span className="w-2 h-2 bg-[#A05A2C] rounded-xs shrink-0" />
                        <span className="text-xs font-bold text-neutral-100 tracking-wide group-hover:text-cyan-300 transition-colors">
                          {tbl.name} ({tbl.thaiName})
                          {tbl.isComposite && (
                            <span className="text-neutral-400 font-normal"> - Composite Entity</span>
                          )}
                        </span>
                      </div>

                      {/* Relational Table Row */}
                      <div className="inline-block overflow-x-auto max-w-full">
                        <div className="flex flex-col">
                          {/* Constraint Header Row (PK / FK tags) */}
                          <div className="flex text-[10px] font-mono leading-none pb-1">
                            {tbl.columns.map((col, idx) => (
                              <div
                                key={idx}
                                className={`text-center px-2 py-0.5 shrink-0 ${
                                  col.tagColor === 'cyan'
                                    ? 'text-cyan-400 font-bold'
                                    : col.tagColor === 'red'
                                    ? 'text-red-400 font-bold'
                                    : col.tagColor === 'orange'
                                    ? 'text-orange-400 font-bold'
                                    : 'text-transparent'
                                }`}
                                style={{ minWidth: '95px' }}
                              >
                                {col.tag || '-'}
                              </div>
                            ))}
                          </div>

                          {/* Attribute Cells Row */}
                          <div className="flex border border-neutral-700/80 bg-[#14171E] rounded-xs divide-x divide-neutral-700/80">
                            {tbl.columns.map((col, idx) => (
                              <div
                                key={idx}
                                className="px-2.5 py-1.5 text-center font-mono text-[11px] text-neutral-200 shrink-0 select-all"
                                style={{ minWidth: '95px' }}
                              >
                                {col.name}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Bottom Note */}
            <div className="mt-8 pt-4 border-t border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-400 gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>คลิกที่ตารางเพื่อดูระเบียนจริงใน Microsoft SQL Server (Click table to inspect live records)</span>
              </div>
              <div className="text-[11px] text-neutral-400">
                Composite Entities: PURCHASING, SHIPPING, SALES (รองรับ M:N Bridge)
              </div>
            </div>
          </div>

          {/* Live Data Inspector Modal / Panel */}
          {selectedTable && (
            <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <Table className="w-4 h-4 text-[#007AFF]" />
                  <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                    ข้อมูลจริงในตาราง: <span className="font-mono text-[#007AFF]">{selectedTable}</span>
                  </h3>
                  {tableData && (
                    <span className="text-xs text-neutral-500">
                      ({tableData.totalCount} ระเบียน)
                    </span>
                  )}
                </div>

                <button
                  onClick={() => handleSelectTable(selectedTable)}
                  className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 text-neutral-600 text-xs flex items-center gap-1"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRows ? 'animate-spin' : ''}`} />
                  <span>รีเฟรช</span>
                </button>
              </div>

              {loadingRows ? (
                <div className="py-8 text-center text-xs text-neutral-400">กำลังโหลดข้อมูลระเบียน...</div>
              ) : tableData && tableData.rows.length > 0 ? (
                <div className="overflow-x-auto max-h-[350px]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 bg-neutral-100 dark:bg-neutral-900 font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                      <tr>
                        {Object.keys(tableData.rows[0]).map((key) => (
                          <th key={key} className="p-2 border-b border-neutral-200 dark:border-neutral-800">
                            {key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80 font-mono text-[11px]">
                      {tableData.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/40">
                          {Object.values(row).map((val: any, colIdx) => (
                            <td key={colIdx} className="p-2 text-neutral-800 dark:text-neutral-200 whitespace-nowrap">
                              {val !== null ? String(val) : <span className="text-neutral-400 italic">NULL</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-neutral-400">ตารางนี้ยังไม่มีข้อมูล</div>
              )}
            </div>
          )}

          {/* Relational Mapping Rules Accordion */}
          <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-3">
            <h4 className="font-bold text-sm text-neutral-900 dark:text-white">
              กฎการแปลงเอนทิตีและความสัมพันธ์ (Mapping Business Rules)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 space-y-1">
                <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-500" />
                  <span>1. กฎการแปลงความสัมพันธ์ 1:N (Foreign Key Placement)</span>
                </div>
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  นำ Primary Key ของฝั่ง 1 (SUPPLIER, CATEGORY, EMPLOYEE) ไปใส่เป็น Foreign Key ในฝั่ง N (PRODUCT, PURCHASE_ORDER, RECEIPT)
                </p>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 space-y-1">
                <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-orange-500" />
                  <span>2. กฎการแปลงความสัมพันธ์ M:N (Composite Entities)</span>
                </div>
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  แตกความสัมพันธ์ M:N ออกเป็นตาราง Bridge Table ได้แก่ <strong>PURCHASING</strong> (สั่งซื้อสินค้า), <strong>SHIPPING</strong> (ส่งสินค้า), และ <strong>SALES</strong> (ขายสินค้า) พร้อม Composite PK/FK
                </p>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 space-y-1">
                <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>3. กฎความสัมพันธ์ 1:1 ระหว่าง PO กับ DELIVERY NOTE</span>
                </div>
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  กำหนด <code className="text-red-500 font-mono">purchase_id</code> ใน DELIVERY_NOTE ให้มีข้อกำหนด UNIQUE เพื่อให้ 1 ใบสั่งซื้อสามารถมีใบส่งสินค้าได้เพียง 1 ใบเท่านั้น
                </p>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 space-y-1">
                <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>4. การบันทึกราคาย้อนหลัง (Historical Price Snapshot)</span>
                </div>
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  บันทึก <code className="text-emerald-500 font-mono">sale_unit_price</code> ใน SALES และ <code className="text-emerald-500 font-mono">wholesale_unit_price</code> ใน SHIPPING เพื่อให้ยอดรวมไม่เปลี่ยนเมื่อราคาหน้าป้ายเปลี่ยน
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Peter Chen Conceptual ER Diagram */}
      {activeTab === 'chen' && (
        <div className="space-y-4">
          <ChenErDiagram />

          <div className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs text-xs space-y-2">
            <h4 className="font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#007AFF]" />
              <span>สรุปภาพรวม Peter Chen Conceptual Model (7 เอนทิตี + 3 เอนทิตีเชิงประกอบ):</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
              <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800">
                <div className="font-bold text-red-500 text-[11px]">7 Entities (สี่เหลี่ยมแดง)</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">CATEGORY, PRODUCT, RECEIPT, PURCHASE ORDER, EMPLOYEE, SUPPLIER, DELIVERY NOTE</div>
              </div>
              <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800">
                <div className="font-bold text-amber-500 text-[11px]">3 Composite Entities (ขอบทองซ้อน)</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">SALES, PURCHASING, SHIPPING (แก้ปัญหา M:N แบบมืออาชีพ)</div>
              </div>
              <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800">
                <div className="font-bold text-emerald-500 text-[11px]">7 Relationships (ข้าวหลามตัดเขียว)</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">HAS, CREATES, MAKES, SUPPLIES, ORDERS FROM, PREPARES, ISSUES</div>
              </div>
              <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800">
                <div className="font-bold text-yellow-500 text-[11px]">34 Attributes (วงรี)</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">ขีดเส้นใต้สีเหลืองกำกับ Primary Key ทุกตารางครบถ้วน</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Complete Data Dictionary for all 10 tables */}
      {activeTab === 'dictionary' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                พจนานุกรมข้อมูล (Data Dictionary - ครบทั้ง 10 ตารางตามรายงานหน้า 32)
              </h3>
              <p className="text-xs text-neutral-500">
                ดึงโครงสร้างคอลัมน์และข้อจำกัด (Constraints) สดจาก SQL Server System Catalog
              </p>
            </div>
            <div className="text-xs font-mono px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
              10 Tables / 34 Attributes
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-neutral-400">กำลังโหลด Data Dictionary...</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {dictionary.map((table) => (
                <div
                  key={table.tableName}
                  className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
                    <div className="flex items-center gap-2">
                      <Table className="w-4 h-4 text-[#007AFF]" />
                      <span className="font-bold text-xs text-neutral-900 dark:text-white font-mono">
                        {table.tableName}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">
                      {table.columns.length} ฟิลด์
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-neutral-100 dark:border-neutral-800 text-neutral-400 font-mono">
                          <th className="pb-1.5 font-medium">ชื่อฟิลด์</th>
                          <th className="pb-1.5 font-medium">ประเภท</th>
                          <th className="pb-1.5 font-medium text-center">PK</th>
                          <th className="pb-1.5 font-medium text-center">NOT NULL</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
                        {table.columns.map((col) => {
                          const isFk = table.foreignKeys.find((fk) => fk.fromColumn === col.name);
                          return (
                            <tr key={col.name} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/40">
                              <td className="py-1.5 text-neutral-900 dark:text-white flex items-center gap-1.5">
                                {col.isPrimaryKey && <Key className="w-3 h-3 text-cyan-500 shrink-0" />}
                                {isFk && <span className="text-[9px] px-1 rounded bg-red-500/10 text-red-500 font-bold shrink-0">FK</span>}
                                <span className={col.isPrimaryKey ? 'font-bold' : ''}>{col.name}</span>
                              </td>
                              <td className="py-1.5 text-neutral-500">{col.type}</td>
                              <td className="py-1.5 text-center">
                                {col.isPrimaryKey ? (
                                  <span className="text-cyan-500 font-bold text-[10px]">PK</span>
                                ) : (
                                  <span className="text-neutral-300 dark:text-neutral-700">-</span>
                                )}
                              </td>
                              <td className="py-1.5 text-center">
                                {col.notNull ? (
                                  <span className="text-emerald-500 font-bold text-[10px]">&check;</span>
                                ) : (
                                  <span className="text-neutral-300 dark:text-neutral-700">-</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* FK Relations */}
                  {table.foreignKeys.length > 0 && (
                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 space-y-1">
                      <span className="text-[10px] font-semibold text-neutral-400">Foreign Keys:</span>
                      {table.foreignKeys.map((fk, idx) => (
                        <div key={idx} className="text-[10px] font-mono text-neutral-500 flex items-center gap-1">
                          <span className="text-red-400 font-bold">{fk.fromColumn}</span>
                          <span>&rarr;</span>
                          <span className="text-[#007AFF]">{fk.toTable}({fk.toColumn})</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
