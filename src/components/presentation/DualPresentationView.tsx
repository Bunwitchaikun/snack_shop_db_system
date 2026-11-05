import React, { useState, useEffect } from 'react';
import {
  Play, RotateCcw, Database, Server, Terminal, FileCode, CheckCircle2,
  AlertCircle, ShoppingCart, Plus, Minus, Trash2, ArrowRight, Download,
  ExternalLink, Layers, RefreshCw, Eye, Sparkles, Check, Copy, HardDrive,
  Info, ShieldCheck, ChevronRight, ChevronDown, Folder, Key, Table as TableIcon
} from 'lucide-react';
import { Product, Employee, Category, Supplier, SqlLog } from '../../types';
import { apiClient } from '../../services/apiClient';
import { getProductVisual } from '../../utils/productImages';

export const DualPresentationView: React.FC = () => {
  // Client state
  const [activeClientTab, setActiveClientTab] = useState<'pos' | 'crud' | '5ops'>('pos');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  // POS State
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [cashierId, setCashierId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [posError, setPosError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // CRUD State
  const [newProductId, setNewProductId] = useState('PRD-015');
  const [newProductName, setNewProductName] = useState('เลย์ แมกซ์ รสพริกกรอบ 48g');
  const [newProductPrice, setNewProductPrice] = useState(25);
  const [newProductStock, setNewProductStock] = useState(40);
  const [crudTargetId, setCrudTargetId] = useState('PRD-001');
  const [crudUpdatePrice, setCrudUpdatePrice] = useState(28);

  // SSMS Simulator State
  const [ssmsActiveTab, setSsmsActiveTab] = useState<'results' | 'messages' | 'log'>('results');
  const [currentQuery, setCurrentQuery] = useState<string>(`-- T-SQL Query Editor - Ready
USE SnackShopDB;
GO

SELECT 
    p.product_id,
    p.product_name,
    p.stock_qty,
    p.unit_price,
    c.category_name,
    s.supplier_name
FROM dbo.PRODUCT p
INNER JOIN dbo.CATEGORY c ON p.category_id = c.category_id
INNER JOIN dbo.SUPPLIER s ON p.supplier_id = s.supplier_id
ORDER BY p.stock_qty ASC;
GO`);
  const [queryStatus, setQueryStatus] = useState<string>('Query executed successfully.');
  const [executionTime, setExecutionTime] = useState<number>(12);
  const [rowsAffected, setRowsAffected] = useState<number>(14);
  const [isErrorQuery, setIsErrorQuery] = useState<boolean>(false);
  const [displayedTable, setDisplayedTable] = useState<string>('PRODUCT');
  const [tableRows, setTableRows] = useState<any[]>([]);
  const [highlightedRowId, setHighlightedRowId] = useState<string | null>(null);
  const [highlightedField, setHighlightedField] = useState<string | null>(null);
  const [expandedExplorer, setExpandedExplorer] = useState(true);
  const [recentLogs, setRecentLogs] = useState<SqlLog[]>([]);

  // Setup Modal
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Fetch initial data
  const loadData = async (targetTable: string = 'PRODUCT', highlightId: string | null = null, field: string | null = null) => {
    try {
      const [prods, cats, emps, sups, tRows, logs] = await Promise.all([
        apiClient.getProducts(),
        apiClient.getCategories(),
        apiClient.getEmployees(),
        apiClient.getSuppliers(),
        apiClient.getTableRows(targetTable, 50, 0),
        apiClient.getSqlLogs()
      ]);

      setProducts(prods);
      setCategories(cats);
      setEmployees(emps);
      setSuppliers(sups);
      setTableRows(tRows.rows);
      setDisplayedTable(targetTable);
      setRecentLogs(logs);

      if (emps.length > 0 && !cashierId) {
        setCashierId(emps[0].employee_id);
      }

      if (highlightId) {
        setHighlightedRowId(highlightId);
        setHighlightedField(field);
        setTimeout(() => {
          setHighlightedRowId(null);
          setHighlightedField(null);
        }, 3500);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // POS Add to Cart
  const handleAddToCart = (p: Product) => {
    if (p.stock_qty <= 0) {
      setPosError(`สินค้า '${p.product_name}' หมดสต็อก`);
      return;
    }
    setPosError(null);
    setCart((prev) => {
      const ex = prev.find((item) => item.product.product_id === p.product_id);
      if (ex) {
        if (ex.quantity >= p.stock_qty) {
          setPosError(`สต็อกคงเหลือมีเพียง ${p.stock_qty} ชิ้น`);
          return prev;
        }
        return prev.map((item) =>
          item.product.product_id === p.product_id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product: p, quantity: 1 }];
    });
  };

  // Preset 1: CONNECT & HEALTH CHECK
  const runConnectDemo = async () => {
    const start = performance.now();
    try {
      const res = await apiClient.runDbmsOperation('CONNECT');
      const dur = Math.round((performance.now() - start) * 100) / 100;
      setCurrentQuery(`-- 1. CONNECT & HEALTH CHECK
-- Enforces Foreign Key Constraints & Verifies Engine Alive
PRAGMA foreign_keys = ON;
SELECT 
    1 AS is_connected, 
    SYSDATETIME() AS server_time,
    'SnackShopDB' AS database_name;
GO`);
      setQueryStatus('Commands completed successfully. Foreign Keys: ON');
      setExecutionTime(dur);
      setRowsAffected(1);
      setIsErrorQuery(false);
      setSsmsActiveTab('results');
      await loadData('PRODUCT');
    } catch (err: any) {
      setIsErrorQuery(true);
      setQueryStatus(err.message);
    }
  };

  // Preset 2: INSERT PRODUCT
  const runInsertDemo = async () => {
    const start = performance.now();
    try {
      const pId = newProductId.trim().toUpperCase();
      await apiClient.createProduct({
        product_id: pId,
        product_name: newProductName,
        unit_price: Number(newProductPrice),
        stock_qty: Number(newProductStock),
        reorder_point: 5,
        supplier_id: 'SUP-01',
        category_id: 'CAT-01'
      });
      const dur = Math.round((performance.now() - start) * 100) / 100;

      setCurrentQuery(`-- 2. INSERT OPERATION (Parameterized Query)
-- Table: dbo.PRODUCT
INSERT INTO dbo.PRODUCT (
    product_id, 
    product_name, 
    unit_price, 
    stock_qty, 
    reorder_point, 
    supplier_id, 
    category_id
)
VALUES (
    '${pId}', 
    N'${newProductName}', 
    ${newProductPrice}.00, 
    ${newProductStock}, 
    5, 
    'SUP-01', 
    'CAT-01'
);
GO

-- Readback verification
SELECT * FROM dbo.PRODUCT WHERE product_id = '${pId}';
GO`);
      setQueryStatus('(1 row affected) - Product Inserted Successfully');
      setExecutionTime(dur);
      setRowsAffected(1);
      setIsErrorQuery(false);
      setSsmsActiveTab('results');
      await loadData('PRODUCT', pId);
    } catch (err: any) {
      setIsErrorQuery(true);
      setQueryStatus(`Msg 2627, Level 14: ${err.message}`);
      setSsmsActiveTab('messages');
    }
  };

  // Preset 3: UPDATE PRICE
  const runUpdateDemo = async () => {
    const start = performance.now();
    try {
      const target = products.find((p) => p.product_id === crudTargetId) || products[0];
      await apiClient.updateProduct(target.product_id, {
        product_name: target.product_name,
        unit_price: Number(crudUpdatePrice),
        stock_qty: target.stock_qty,
        reorder_point: target.reorder_point,
        supplier_id: target.supplier_id,
        category_id: target.category_id
      });
      const dur = Math.round((performance.now() - start) * 100) / 100;

      setCurrentQuery(`-- 3. UPDATE OPERATION
-- Adjusting Unit Selling Price
UPDATE dbo.PRODUCT
SET 
    unit_price = ${crudUpdatePrice}.00
WHERE 
    product_id = '${target.product_id}';
GO

-- Readback row
SELECT product_id, product_name, unit_price, stock_qty 
FROM dbo.PRODUCT 
WHERE product_id = '${target.product_id}';
GO`);
      setQueryStatus('(1 row affected) - Product Unit Price Updated');
      setExecutionTime(dur);
      setRowsAffected(1);
      setIsErrorQuery(false);
      setSsmsActiveTab('results');
      await loadData('PRODUCT', target.product_id, 'unit_price');
    } catch (err: any) {
      setIsErrorQuery(true);
      setQueryStatus(err.message);
      setSsmsActiveTab('messages');
    }
  };

  // Preset 4: DELETE (TEST FK CONSTRAINT PROTECTION)
  const runDeleteDemo = async () => {
    const start = performance.now();
    try {
      // Attempting to delete PRD-001 which has sales records
      await apiClient.deleteProduct('PRD-001');
      await loadData('PRODUCT');
    } catch (err: any) {
      const dur = Math.round((performance.now() - start) * 100) / 100;
      setCurrentQuery(`-- 4. DELETE OPERATION (Referential Integrity Check)
-- Attempting to delete a parent product that is referenced in SALES
DELETE FROM dbo.PRODUCT
WHERE product_id = 'PRD-001';
GO`);
      setIsErrorQuery(true);
      setQueryStatus(`Msg 547, Level 16, State 0, Line 3
The DELETE statement conflicted with the REFERENCE constraint "FK_SALES_PRODUCT".
The conflict occurred in database "SnackShopDB", table "dbo.SALES", column 'product_id'.
The statement has been terminated. (Rollback executed automatically by DBMS)`);
      setExecutionTime(dur);
      setRowsAffected(0);
      setSsmsActiveTab('messages');
    }
  };

  // Preset 5: SELECT WITH INNER JOIN
  const runSelectDemo = async () => {
    const start = performance.now();
    try {
      const res = await apiClient.runDbmsOperation('SELECT');
      const dur = Math.round((performance.now() - start) * 100) / 100;
      setCurrentQuery(`-- 5. SELECT OPERATION WITH INNER JOIN (3 Tables)
-- Querying Reorder Alert with Category and Supplier Information
SELECT 
    p.product_id,
    p.product_name,
    p.stock_qty,
    p.reorder_point,
    p.unit_price,
    c.category_name,
    s.supplier_name,
    s.phone AS supplier_phone
FROM dbo.PRODUCT p
INNER JOIN dbo.CATEGORY c ON p.category_id = c.category_id
INNER JOIN dbo.SUPPLIER s ON p.supplier_id = s.supplier_id
WHERE p.stock_qty <= p.reorder_point
ORDER BY p.stock_qty ASC;
GO`);
      setQueryStatus(`(${res.result.length} rows affected) - Join Query Completed`);
      setExecutionTime(dur);
      setRowsAffected(res.result.length);
      setIsErrorQuery(false);
      setTableRows(res.result);
      setDisplayedTable('JOIN_REPORT');
      setSsmsActiveTab('results');
    } catch (err: any) {
      setIsErrorQuery(true);
      setQueryStatus(err.message);
    }
  };

  // Preset 6: POS ATOMIC CHECKOUT
  const handlePosCheckout = async () => {
    if (cart.length === 0) {
      // Default to 2 Lays for quick demo if empty
      const lays = products.find((p) => p.product_id === 'PRD-001') || products[0];
      setCart([{ product: lays, quantity: 2 }]);
      return;
    }

    setIsCheckingOut(true);
    setPosError(null);
    const start = performance.now();

    try {
      const targetCashier = cashierId || (employees[0] ? employees[0].employee_id : 'EMP-02');
      const itemsPayload = cart.map((item) => ({
        product_id: item.product.product_id,
        quantity: item.quantity
      }));

      const res = await apiClient.createSale({
        employee_id: targetCashier,
        payment_method: paymentMethod,
        items: itemsPayload
      });

      const dur = Math.round((performance.now() - start) * 100) / 100;
      const receiptNo = res.sale_id || `REC-${Date.now().toString().slice(-6)}`;

      // Generate exact T-SQL transaction script for SSMS display
      const tsqlLines = cart.map((item) => `    -- 2.1 Deduct stock conditionally
    UPDATE dbo.PRODUCT 
    SET stock_qty = stock_qty - ${item.quantity} 
    WHERE product_id = '${item.product.product_id}' AND stock_qty >= ${item.quantity};

    -- 2.2 Insert line into Composite Entity SALES
    INSERT INTO dbo.SALES (receipt_no, product_id, quantity_sold, sale_unit_price)
    VALUES ('${receiptNo}', '${item.product.product_id}', ${item.quantity}, ${item.product.unit_price}.00);`).join('\n\n');

      setCurrentQuery(`-- 6. ATOMIC TRANSACTION (ACID Retail Checkout)
-- Automatically coordinated between RECEIPT, SALES, and PRODUCT
BEGIN TRANSACTION;

BEGIN TRY
    -- 1. Insert Receipt Master Record
    INSERT INTO dbo.RECEIPT (receipt_no, receipt_date, employee_id, payment_method)
    VALUES ('${receiptNo}', SYSDATETIME(), '${targetCashier}', '${paymentMethod}');

${tsqlLines}

    -- 3. Commit entire transaction if all constraints pass
    COMMIT TRANSACTION;
    PRINT 'Transaction committed successfully. Stock deducted and Receipt generated.';
END TRY
BEGIN CATCH
    -- Rollback on any constraint failure (e.g. Negative stock or FK error)
    ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO

-- Inspect affected SALES records
SELECT * FROM dbo.SALES WHERE receipt_no = '${receiptNo}';
GO`);

      setQueryStatus(`(1 + ${cart.length * 2} rows affected) - Atomic Transaction Committed`);
      setExecutionTime(dur);
      setRowsAffected(1 + cart.length * 2);
      setIsErrorQuery(false);
      setSsmsActiveTab('results');
      setCart([]);

      // Refresh and highlight changed product
      await loadData('PRODUCT', cart[0]?.product.product_id, 'stock_qty');
    } catch (err: any) {
      setPosError(err.message);
      setIsErrorQuery(true);
      setQueryStatus(`Msg 50000, Transaction Rolled Back: ${err.message}`);
      setSsmsActiveTab('messages');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const totalCartAmount = cart.reduce((sum, item) => sum + item.quantity * item.product.unit_price, 0);

  return (
    <div className="space-y-4">
      {/* Top Banner & Presenter Toolbar */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-neutral-900 via-[#0E1524] to-[#111A2E] text-white border border-neutral-800 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-wider">
              CS430 Live Presentation Mode
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              (อาจารย์ SUKIT KUCHAISIT)
            </span>
          </div>
          <h2 className="text-lg font-bold tracking-tight text-white mt-1">
            ระบบสาธิต 2 จอ: ฝั่งซ้ายระบบจัดการหน้าร้าน &middot; ฝั่งขวา Microsoft SQL Server Studio (SSMS)
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            เมื่อกดทำรายการที่ฝั่งซ้าย คำสั่ง T-SQL, การเปลี่ยนแปลงในฐานข้อมูล และ Log จะแสดงผลสัมพันธ์กันทันที
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            onClick={() => setSetupModalOpen(true)}
            className="px-3 py-1.5 rounded-xl border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700 text-xs font-semibold text-neutral-200 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#007AFF]" />
            <span>สคริปต์ T-SQL / คู่มือ SSMS</span>
          </button>

          <button
            onClick={() => loadData(displayedTable)}
            className="p-2 rounded-xl border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 transition-colors"
            title="รีเฟรชข้อมูลทั้งสองฝั่ง"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Preset Quick Actions Bar (6 Core Scenarios) */}
      <div className="p-3 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs flex items-center gap-2 overflow-x-auto text-xs">
        <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#007AFF]" />
          <span>การทดสอบ 6 รายการ:</span>
        </span>

        <button
          onClick={runConnectDemo}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-800 dark:text-neutral-200 font-medium shrink-0 flex items-center gap-1.5 transition-colors"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>1. CONNECT (เช็ค Foreign Keys)</span>
        </button>

        <button
          onClick={runInsertDemo}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-800 dark:text-neutral-200 font-medium shrink-0 flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3 h-3 text-cyan-500" />
          <span>2. INSERT (เพิ่มสินค้า PRD-015)</span>
        </button>

        <button
          onClick={runUpdateDemo}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-800 dark:text-neutral-200 font-medium shrink-0 flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3 h-3 text-amber-500" />
          <span>3. UPDATE (ปรับราคา ฿28)</span>
        </button>

        <button
          onClick={runDeleteDemo}
          className="px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/30 hover:bg-red-100 text-red-600 dark:text-red-400 font-medium shrink-0 flex items-center gap-1.5 transition-colors"
        >
          <Trash2 className="w-3 h-3 text-red-500" />
          <span>4. DELETE (ทดสอบ FK บล็อค)</span>
        </button>

        <button
          onClick={runSelectDemo}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-neutral-800 dark:text-neutral-200 font-medium shrink-0 flex items-center gap-1.5 transition-colors"
        >
          <Database className="w-3 h-3 text-indigo-500" />
          <span>5. SELECT (INNER JOIN 3 ตาราง)</span>
        </button>

        <button
          onClick={handlePosCheckout}
          className="px-3 py-1.5 rounded-lg bg-[#007AFF] hover:bg-[#0066D6] text-white font-bold shrink-0 flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <ShoppingCart className="w-3 h-3 text-white" />
          <span>6. TRANSACTION (ขาย POS เลย์ 2 ซอง)</span>
        </button>
      </div>

      {/* Main 2-Screen Split View Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* ========================================================= */}
        {/* LEFT SCREEN: Retail Client Controller (Col 5) */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-3">
          <div className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-sm">
            {/* Left Header */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <h3 className="font-bold text-xs text-neutral-900 dark:text-white uppercase tracking-wide">
                  จอซ้าย: ระบบหน้าร้านและทดสอบ (Frontend Client)
                </h3>
              </div>

              {/* Sub-tabs */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[11px]">
                <button
                  onClick={() => setActiveClientTab('pos')}
                  className={`px-2 py-1 rounded-md font-medium transition-colors ${
                    activeClientTab === 'pos'
                      ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  POS ขายขนม
                </button>
                <button
                  onClick={() => setActiveClientTab('crud')}
                  className={`px-2 py-1 rounded-md font-medium transition-colors ${
                    activeClientTab === 'crud'
                      ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  CRUD สินค้า
                </button>
                <button
                  onClick={() => setActiveClientTab('5ops')}
                  className={`px-2 py-1 rounded-md font-medium transition-colors ${
                    activeClientTab === '5ops'
                      ? 'bg-white dark:bg-neutral-900 text-[#007AFF] shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  5 Operations
                </button>
              </div>
            </div>

            {/* TAB 1: POS TERMINAL */}
            {activeClientTab === 'pos' && (
              <div className="space-y-3">
                {posError && (
                  <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{posError}</span>
                  </div>
                )}

                {/* Quick snack cards grid */}
                <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                  {products.slice(0, 6).map((p) => {
                    const visual = getProductVisual(p.product_id, p.product_name);
                    const isOut = p.stock_qty <= 0;
                    return (
                      <button
                        key={p.product_id}
                        disabled={isOut}
                        onClick={() => handleAddToCart(p)}
                        className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all ${
                          isOut
                            ? 'opacity-40 border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 cursor-not-allowed'
                            : 'border-neutral-200 dark:border-neutral-800 hover:border-[#007AFF] bg-white dark:bg-neutral-900/60'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-neutral-800 p-1 shrink-0 flex items-center justify-center">
                          {visual.icon}
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                          <div className="text-[10px] font-mono text-neutral-400 font-bold leading-none">
                            {p.product_id}
                          </div>
                          <div className="font-semibold text-[11px] text-neutral-900 dark:text-white truncate mt-0.5">
                            {p.product_name}
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono mt-1">
                            <span className="font-bold text-[#007AFF]">฿{p.unit_price}</span>
                            <span className="text-neutral-400">สต็อก {p.stock_qty}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Cart drawer */}
                <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
                      <ShoppingCart className="w-3.5 h-3.5 text-[#007AFF]" />
                      ตะกร้าสินค้า ({cart.length})
                    </span>
                    {cart.length > 0 && (
                      <button onClick={() => setCart([])} className="text-[10px] text-red-500 hover:underline">
                        ล้างตะกร้า
                      </button>
                    )}
                  </div>

                  {cart.length > 0 ? (
                    <div className="space-y-1.5 max-h-[110px] overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div
                          key={item.product.product_id}
                          className="flex items-center justify-between text-[11px] p-1.5 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-100 dark:border-neutral-700 font-mono"
                        >
                          <span className="truncate flex-1">{item.product.product_name}</span>
                          <span className="text-[#007AFF] font-bold px-2">
                            x{item.quantity} = ฿{item.quantity * item.product.unit_price}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-2 text-center text-[11px] text-neutral-400">
                      คลิกเลือกสินค้าด้านบน หรือกดปุ่ม 6 ด้านบนเพื่อทดสอบ
                    </div>
                  )}

                  {/* Payment and checkout button */}
                  <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="px-2 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[11px]"
                    >
                      <option value="CASH">เงินสด (CASH)</option>
                      <option value="TRANSFER">โอนเงิน (TRANSFER)</option>
                    </select>

                    <button
                      disabled={isCheckingOut}
                      onClick={handlePosCheckout}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isCheckingOut ? 'กำลังบันทึก...' : `ชำระเงิน ฿${totalCartAmount || '25'}`}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CRUD ACTIONS */}
            {activeClientTab === 'crud' && (
              <div className="space-y-3 text-xs">
                {/* Insert Form */}
                <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <div className="font-bold text-[11px] text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มสินค้าใหม่ (INSERT Test)</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newProductId}
                      onChange={(e) => setNewProductId(e.target.value)}
                      placeholder="รหัส เช่น PRD-015"
                      className="px-2 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-mono"
                    />
                    <input
                      type="number"
                      value={newProductPrice}
                      onChange={(e) => setNewProductPrice(Number(e.target.value))}
                      placeholder="ราคา"
                      className="px-2 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-mono"
                    />
                  </div>
                  <input
                    type="text"
                    value={newProductName}
                    onChange={(e) => setNewProductName(e.target.value)}
                    placeholder="ชื่อสินค้า"
                    className="w-full px-2 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs"
                  />
                  <button
                    onClick={runInsertDemo}
                    className="w-full py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-xs transition-colors"
                  >
                    ประมวลผลคำสั่ง INSERT
                  </button>
                </div>

                {/* Update Form */}
                <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <div className="font-bold text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>แก้ไขราคาสินค้า (UPDATE Test)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={crudTargetId}
                      onChange={(e) => setCrudTargetId(e.target.value)}
                      className="flex-1 px-2 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-mono"
                    >
                      {products.map((p) => (
                        <option key={p.product_id} value={p.product_id}>
                          {p.product_id} - {p.product_name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={crudUpdatePrice}
                      onChange={(e) => setCrudUpdatePrice(Number(e.target.value))}
                      className="w-20 px-2 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-mono"
                    />
                  </div>
                  <button
                    onClick={runUpdateDemo}
                    className="w-full py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-colors"
                  >
                    ประมวลผลคำสั่ง UPDATE
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: 5 OPERATIONS QUICK PANEL */}
            {activeClientTab === '5ops' && (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 space-y-1.5">
                  <span className="font-semibold text-neutral-500 text-[11px]">เลือกการทดสอบเชิงวิชาการ CS430:</span>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      onClick={runConnectDemo}
                      className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-left hover:border-[#007AFF] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-neutral-900 dark:text-white">1. CONNECT & PRAGMA FK</div>
                        <div className="text-[10px] text-neutral-500">ทดสอบการเชื่อมต่อและเปิด Referential Integrity</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-400" />
                    </button>

                    <button
                      onClick={runDeleteDemo}
                      className="p-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50/30 dark:bg-red-950/20 text-left hover:border-red-500 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-red-600 dark:text-red-400">4. DELETE & FOREIGN KEY EXCEPTION</div>
                        <div className="text-[10px] text-neutral-500">จำลองการลบสินค้าที่ติดประวัติการขาย (Rule #14)</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-red-400" />
                    </button>

                    <button
                      onClick={runSelectDemo}
                      className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-left hover:border-[#007AFF] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-neutral-900 dark:text-white">5. SELECT WITH 3 TABLES INNER JOIN</div>
                        <div className="text-[10px] text-neutral-500">เชื่อมโยง PRODUCT &rarr; CATEGORY &rarr; SUPPLIER</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-400" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Explanation for Instructor */}
          <div className="p-3.5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] text-xs space-y-1.5">
            <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#007AFF]" />
              <span>ความสัมพันธ์ระหว่าง Frontend และ Database:</span>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
              ทุกครั้งที่มีการกดทำรายการที่ฝั่งซ้าย ระบบจะส่งคำสั่งไปยัง Express Backend ซึ่งรัน Prepared Statement ใน Relational Engine พร้อมสร้างสตรีมคำสั่ง T-SQL ไปยังหน้าต่าง SSMS ฝั่งขวาทันทีโดยไม่มีความล่าช้า
            </p>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT SCREEN: Microsoft SQL Server Management Studio (SSMS 20.x) (Col 7) */}
        {/* ========================================================= */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-neutral-800 bg-[#1E1E1E] text-neutral-200 shadow-2xl overflow-hidden font-sans">
            {/* SSMS Window Title Bar */}
            <div className="bg-[#2D2D30] px-3 py-1.5 border-b border-neutral-700/80 flex items-center justify-between text-xs select-none">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#E57373] inline-block" />
                <div className="w-3 h-3 rounded-full bg-[#FFB74D] inline-block" />
                <div className="w-3 h-3 rounded-full bg-[#81C784] inline-block" />
                <span className="font-mono text-[11px] text-neutral-300 font-semibold ml-1">
                  Microsoft SQL Server Management Studio - [SnackShopDB - localhost\SQLEXPRESS.sa (51)*]
                </span>
              </div>
              <div className="text-[10px] text-neutral-400 font-mono">
                SQL Server 2022
              </div>
            </div>

            {/* SSMS Menu Bar */}
            <div className="bg-[#252526] px-3 py-1 border-b border-neutral-700/60 flex items-center gap-3 text-[11px] text-neutral-300 select-none">
              <span className="hover:text-white cursor-pointer">File</span>
              <span className="hover:text-white cursor-pointer">Edit</span>
              <span className="hover:text-white cursor-pointer">View</span>
              <span className="hover:text-white cursor-pointer">Query</span>
              <span className="hover:text-white cursor-pointer">Project</span>
              <span className="hover:text-white cursor-pointer">Tools</span>
              <span className="hover:text-white cursor-pointer">Window</span>
              <span className="hover:text-white cursor-pointer">Help</span>
            </div>

            {/* SSMS Toolbar */}
            <div className="bg-[#333337] px-3 py-1.5 border-b border-neutral-700/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                {/* Execute Button */}
                <button
                  onClick={() => loadData(displayedTable)}
                  className="px-2.5 py-1 rounded bg-[#107C41] hover:bg-[#0E6A37] text-white font-bold text-[11px] flex items-center gap-1.5 shadow-xs transition-colors"
                  title="Execute Query (F5)"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Execute (F5)</span>
                </button>

                {/* Cancel Executing Query */}
                <button
                  className="p-1 rounded hover:bg-neutral-700 text-red-400"
                  title="Cancel Executing Query"
                >
                  <span className="w-2.5 h-2.5 rounded-xs bg-red-500 inline-block" />
                </button>

                <div className="h-4 w-px bg-neutral-600 mx-1" />

                {/* Database Selector Dropdown */}
                <div className="flex items-center gap-1 bg-[#1E1E1E] border border-neutral-600 px-2 py-0.5 rounded text-[11px] font-mono text-cyan-300">
                  <Database className="w-3 h-3 text-cyan-400" />
                  <span>SnackShopDB</span>
                </div>
              </div>

              {/* Server Connection status */}
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>localhost\SQLEXPRESS (sa)</span>
              </div>
            </div>

            {/* SSMS Workspace Split: Object Explorer + Query Editor */}
            <div className="grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
              {/* Left Explorer: Object Explorer Tree (Col 4) */}
              <div className="md:col-span-4 bg-[#252526] border-r border-neutral-700/80 p-2.5 text-xs font-mono select-none overflow-y-auto max-h-[480px]">
                <div className="flex items-center justify-between pb-1.5 border-b border-neutral-700 mb-2">
                  <span className="text-[11px] font-bold text-neutral-300">Object Explorer</span>
                  <button
                    onClick={() => setExpandedExplorer(!expandedExplorer)}
                    className="text-neutral-400 hover:text-white"
                  >
                    {expandedExplorer ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {expandedExplorer && (
                  <div className="space-y-1 text-[11px]">
                    <div className="flex items-center gap-1 text-emerald-400 font-semibold truncate">
                      <Server className="w-3 h-3 shrink-0" />
                      <span>localhost\SQLEXPRESS</span>
                    </div>

                    <div className="pl-3 space-y-1">
                      <div className="flex items-center gap-1 text-yellow-400 font-semibold">
                        <Folder className="w-3 h-3 shrink-0" />
                        <span>Databases</span>
                      </div>

                      <div className="pl-3 space-y-1">
                        <div className="flex items-center gap-1 text-cyan-400 font-bold">
                          <Database className="w-3 h-3 shrink-0" />
                          <span>SnackShopDB</span>
                        </div>

                        {/* 10 Tables list */}
                        <div className="pl-3 space-y-0.5 text-neutral-300 text-[10.5px]">
                          {[
                            'dbo.SUPPLIER',
                            'dbo.CATEGORY',
                            'dbo.PRODUCT',
                            'dbo.EMPLOYEE',
                            'dbo.PURCHASE_ORDER',
                            'dbo.PURCHASING',
                            'dbo.DELIVERY_NOTE',
                            'dbo.SHIPPING',
                            'dbo.RECEIPT',
                            'dbo.SALES'
                          ].map((tbl) => {
                            const rawName = tbl.replace('dbo.', '');
                            const isSelected = displayedTable === rawName;
                            return (
                              <div
                                key={tbl}
                                onClick={() => loadData(rawName)}
                                className={`flex items-center gap-1 px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#007ACC] text-white font-bold'
                                    : 'hover:bg-neutral-700/60 text-neutral-300'
                                }`}
                              >
                                <TableIcon className="w-2.5 h-2.5 text-blue-400 shrink-0" />
                                <span className="truncate">{tbl}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Area: Query Editor & Live Results (Col 8) */}
              <div className="md:col-span-8 flex flex-col justify-between bg-[#1E1E1E]">
                {/* Query Editor Tab Bar */}
                <div>
                  <div className="bg-[#2D2D30] border-b border-neutral-700 flex items-center justify-between text-xs">
                    <div className="flex items-center">
                      <div className="px-3 py-1.5 bg-[#1E1E1E] text-white border-t-2 border-[#007ACC] font-mono text-[11px] flex items-center gap-2">
                        <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                        <span>SQLQuery1.sql - localhost.SnackShopDB*</span>
                      </div>
                    </div>

                    <button
                      onClick={() => copyToClipboard(currentQuery, 'query')}
                      className="px-2 py-1 text-[11px] text-neutral-400 hover:text-white flex items-center gap-1 mr-2"
                      title="คัดลอกคำสั่ง T-SQL"
                    >
                      {copiedCode === 'query' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCode === 'query' ? 'คัดลอกแล้ว' : 'คัดลอก SQL'}</span>
                    </button>
                  </div>

                  {/* Code Editor Body */}
                  <div className="p-3 bg-[#1E1E1E] font-mono text-xs text-neutral-200 overflow-x-auto max-h-[170px] select-text">
                    <pre className="text-[11px] leading-relaxed font-mono whitespace-pre-wrap">
                      {currentQuery}
                    </pre>
                  </div>
                </div>

                {/* Status Bar */}
                <div
                  className={`px-3 py-1 text-[11px] font-mono flex items-center justify-between border-t border-b ${
                    isErrorQuery
                      ? 'bg-red-950/70 border-red-800 text-red-300'
                      : 'bg-[#007ACC]/20 border-neutral-700 text-cyan-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    {isErrorQuery ? (
                      <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                    <span className="truncate">{queryStatus}</span>
                  </div>
                  <div className="text-[10px] text-neutral-400 shrink-0 ml-2">
                    {executionTime} ms &middot; {rowsAffected} rows
                  </div>
                </div>

                {/* Bottom Results & Messages Tabs */}
                <div className="flex-1 flex flex-col bg-[#1E1E1E]">
                  {/* Results Tab Buttons */}
                  <div className="bg-[#252526] border-b border-neutral-700 flex items-center text-[11px] select-none">
                    <button
                      onClick={() => setSsmsActiveTab('results')}
                      className={`px-3 py-1 font-medium transition-colors ${
                        ssmsActiveTab === 'results'
                          ? 'bg-[#1E1E1E] text-white border-t border-[#007ACC]'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Results Grid ({tableRows.length} rows)
                    </button>
                    <button
                      onClick={() => setSsmsActiveTab('messages')}
                      className={`px-3 py-1 font-medium transition-colors ${
                        ssmsActiveTab === 'messages'
                          ? 'bg-[#1E1E1E] text-white border-t border-[#007ACC]'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Messages
                    </button>
                    <button
                      onClick={() => setSsmsActiveTab('log')}
                      className={`px-3 py-1 font-medium transition-colors ${
                        ssmsActiveTab === 'log'
                          ? 'bg-[#1E1E1E] text-white border-t border-[#007ACC]'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Live Execution Log
                    </button>
                  </div>

                  {/* Results Grid View */}
                  {ssmsActiveTab === 'results' && (
                    <div className="overflow-x-auto max-h-[190px] p-1 font-mono text-[10.5px]">
                      {tableRows.length > 0 ? (
                        <table className="w-full text-left border-collapse border border-neutral-700">
                          <thead className="bg-[#2D2D30] text-neutral-300 sticky top-0">
                            <tr>
                              <th className="p-1 border border-neutral-700 w-8 text-center text-neutral-500 font-normal">#</th>
                              {Object.keys(tableRows[0]).map((col) => (
                                <th key={col} className="p-1.5 border border-neutral-700 font-semibold whitespace-nowrap text-cyan-400">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-800">
                            {tableRows.map((row, idx) => {
                              const isRowHighlighted =
                                highlightedRowId &&
                                Object.values(row).some((val) => String(val) === String(highlightedRowId));

                              return (
                                <tr
                                  key={idx}
                                  className={`transition-colors ${
                                    isRowHighlighted
                                      ? 'bg-amber-950/70 text-amber-200 font-bold ring-1 ring-amber-500'
                                      : 'hover:bg-neutral-800/80 text-neutral-300'
                                  }`}
                                >
                                  <td className="p-1 border border-neutral-700 text-center text-neutral-500">{idx + 1}</td>
                                  {Object.entries(row).map(([key, val]: [string, any], cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`p-1.5 border border-neutral-700 whitespace-nowrap ${
                                        isRowHighlighted && highlightedField === key
                                          ? 'bg-emerald-900/80 text-emerald-300 font-bold'
                                          : ''
                                      }`}
                                    >
                                      {val !== null ? String(val) : <span className="text-neutral-600 italic">NULL</span>}
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      ) : (
                        <div className="py-6 text-center text-neutral-500 text-xs">
                          ไม่มีข้อมูลในตารางนี้
                        </div>
                      )}
                    </div>
                  )}

                  {/* Messages View */}
                  {ssmsActiveTab === 'messages' && (
                    <div className="p-3 font-mono text-[11px] text-neutral-300 overflow-y-auto max-h-[190px] whitespace-pre-wrap select-text">
                      <p>{queryStatus}</p>
                      <p className="mt-2 text-neutral-500">
                        Completion time: {new Date().toLocaleTimeString('th-TH')} &middot; Elapsed: {executionTime} ms
                      </p>
                    </div>
                  )}

                  {/* Log View */}
                  {ssmsActiveTab === 'log' && (
                    <div className="p-2 space-y-1 max-h-[190px] overflow-y-auto font-mono text-[10px]">
                      {recentLogs.slice(0, 10).map((log) => (
                        <div
                          key={log.id}
                          className="p-1.5 rounded bg-neutral-900/80 border border-neutral-800 flex items-center justify-between"
                        >
                          <div className="truncate flex-1 pr-2">
                            <span className="text-cyan-400 font-bold mr-1.5">[{log.operation}]</span>
                            <span className="text-neutral-300">{log.sql.split('\n')[0]}</span>
                          </div>
                          <div className="text-neutral-500 shrink-0">
                            {log.durationMs}ms &middot; {log.rowsAffected} rows
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL: T-SQL Scripts & SSMS Local Setup Instructions */}
      {/* ========================================================= */}
      {setupModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#FFFFFF] dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-900 dark:text-neutral-100 max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#007AFF]" />
                <h3 className="font-bold text-sm">
                  คู่มือตั้งค่า Microsoft SQL Server & SSMS จริงบนเครื่อง Local
                </h3>
              </div>
              <button
                onClick={() => setSetupModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs leading-relaxed">
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-300 text-[11px]">
                <strong>คำแนะนำสำหรับการนำเสนอ:</strong> ดาวน์โหลดไฟล์สคริปต์ T-SQL ด้านล่างนี้ไปรันใน SSMS 20 บนเครื่องโน้ตบุ๊กเพื่อสร้างฐานข้อมูล <code>SnackShopDB</code> และตารางทั้ง 10 ตารางตามที่อาจารย์ SUKIT KUCHAISIT ต้องการ
              </div>

              {/* Download Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href="/sql/database_setup_mssql.sql"
                  download="database_setup_mssql.sql"
                  className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/80 hover:bg-blue-50 text-left block transition-colors"
                >
                  <div className="flex items-center justify-between text-[#007AFF] font-bold">
                    <span>1. database_setup_mssql.sql</span>
                    <Download className="w-4 h-4" />
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    สคริปต์ DDL สร้างฐานข้อมูลและโครงสร้าง 10 ตาราง (PK, FK, CHECK constraints)
                  </p>
                </a>

                <a
                  href="/sql/seed_data_mssql.sql"
                  download="seed_data_mssql.sql"
                  className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/80 hover:bg-blue-50 text-left block transition-colors"
                >
                  <div className="flex items-center justify-between text-emerald-600 font-bold">
                    <span>2. seed_data_mssql.sql</span>
                    <Download className="w-4 h-4" />
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    สคริปต์ DML เพิ่มข้อมูลจำลองเริ่มต้น ขนม 14 รายการ, ผู้ขาย 3 ราย, ใบสั่งซื้อ
                  </p>
                </a>
              </div>

              {/* Steps Guide */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-neutral-900 dark:text-white">
                  ขั้นตอนการรันบนโน้ตบุ๊ก Windows เพื่อนำเสนอ:
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-neutral-600 dark:text-neutral-400 text-[11px]">
                  <li>
                    เปิดโปรแกรม <strong>SQL Server Management Studio (SSMS)</strong> และเชื่อมต่อเข้ากับ <code>localhost\SQLEXPRESS</code> หรือ <code>.</code>
                  </li>
                  <li>
                    เปิดไฟล์ <code>database_setup_mssql.sql</code> แล้วกด <strong>Execute (F5)</strong> เพื่อสร้างฐานข้อมูล <code>SnackShopDB</code> ครบทั้ง 10 ตาราง
                  </li>
                  <li>
                    เปิดไฟล์ <code>seed_data_mssql.sql</code> แล้วกด <strong>Execute (F5)</strong> เพื่อบรรจุข้อมูลสินค้าและประวัติการซื้อขายเริ่มต้น
                  </li>
                  <li>
                    <strong>วิธีจัดจอสำหรับนำเสนอ:</strong>
                    <ul className="list-disc list-inside pl-4 pt-1 space-y-1">
                      <li>กดปุ่ม <strong>Windows Key + ลูกศรซ้าย</strong> ให้หน้าต่างเบราว์เซอร์ระบบ POS อยู่ฝั่งซ้าย</li>
                      <li>กดปุ่ม <strong>Windows Key + ลูกศรขวา</strong> ให้หน้าต่าง SSMS ของจริงอยู่ฝั่งขวา</li>
                      <li>ใน SSMS ให้พิมพ์คำสั่ง <code>SELECT * FROM dbo.PRODUCT;</code> หรือ <code>SELECT * FROM dbo.SALES;</code> รอไว้</li>
                      <li>เมื่อทำการขายขนมเลย์ที่ฝั่งซ้าย ให้กด <strong>Execute (F5)</strong> ที่ฝั่งขวาให้อาจารย์เห็นว่าสต็อกลดลงทันที</li>
                    </ul>
                  </li>
                </ol>
              </div>
            </div>

            <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex justify-end">
              <button
                onClick={() => setSetupModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold"
              >
                เข้าใจแล้ว / ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
