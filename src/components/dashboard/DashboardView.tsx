import React, { useState, useEffect } from 'react';
import {
  Package, AlertTriangle, TrendingUp, ShoppingBag, ArrowRight,
  RefreshCw, CheckCircle, Clock, Plus, Store, Columns2, Sparkles
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { NavPage } from '../layout/AppShell';

interface DashboardViewProps {
  onNavigate: (page: NavPage) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [kpi, setKpi] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getKPI();
      setKpi(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading && !kpi) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-[#007AFF]" />
          <p className="text-xs text-neutral-500">กำลังดึงข้อมูลเรียลไทม์จากฐานข้อมูล SQL...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            ภาพรวมระบบและการเงิน (Dashboard)
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            ข้อมูลสดจากฐานข้อมูลสัมพันธ์ SQLite / D1 (บริษัท สแน็คช็อป จำกัด)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('dual_presentation')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-xs font-semibold shadow-xs transition-all"
          >
            <Columns2 className="w-4 h-4" />
            <span>สาธิต 2 จอ (Live Demo)</span>
          </button>
          <button
            onClick={() => onNavigate('sales')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>เปิดหน้าร้าน POS</span>
          </button>
          <button
            onClick={fetchDashboard}
            className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-colors"
            title="รีเฟรชข้อมูลจากฐานข้อมูล"
            aria-label="รีเฟรชข้อมูล"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 text-xs">
          {error}
        </div>
      )}

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Products */}
        <div
          onClick={() => onNavigate('products')}
          className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs hover:border-[#007AFF]/40 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-medium">รายการสินค้าทั้งหมด</span>
            <Package className="w-4 h-4 text-[#007AFF]" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-neutral-900 dark:text-white">
            {kpi?.totalProducts ?? 0}
          </div>
          <div className="text-[11px] text-neutral-500 mt-1 flex items-center gap-1">
            <span>ตาราง PRODUCT</span>
            <ArrowRight className="w-3 h-3 text-neutral-400" />
          </div>
        </div>

        {/* Total Revenue */}
        <div
          onClick={() => onNavigate('reports')}
          className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs hover:border-[#34C759]/40 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-medium">ยอดขายรวมสุทธิ</span>
            <TrendingUp className="w-4 h-4 text-[#34C759]" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-neutral-900 dark:text-white">
            ฿{(kpi?.totalRevenue ?? 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-neutral-500 mt-1">
            คำนวณจาก {kpi?.totalSales ?? 0} ใบเสร็จ (SALE_ITEM)
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div
          onClick={() => onNavigate('inventory')}
          className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs hover:border-[#FF9500]/40 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-medium">สินค้าต่ำกว่าจุดสั่งซื้อ</span>
            <AlertTriangle className="w-4 h-4 text-[#FF9500]" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-[#FF9500]">
            {kpi?.lowStockCount ?? 0}
          </div>
          <div className="text-[11px] text-neutral-500 mt-1">
            stock_qty ≤ reorder_point
          </div>
        </div>

        {/* Purchase Orders */}
        <div
          onClick={() => onNavigate('purchases')}
          className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs hover:border-purple-400/40 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-medium">ใบสั่งซื้อสินค้าเข้า</span>
            <ShoppingBag className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-neutral-900 dark:text-white">
            {kpi?.totalPurchases ?? 0}
          </div>
          <div className="text-[11px] text-neutral-500 mt-1">
            รับเข้าแล้ว ฿{(kpi?.totalPurchasesCost ?? 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Two Column Layout: Recent Sales & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales Table */}
        <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                รายการขายล่าสุด (Recent Receipts)
              </h3>
              <p className="text-[11px] text-neutral-500">
                ประวัติการชำระเงินที่บันทึกราคาขายแบบ Snapshot
              </p>
            </div>
            <button
              onClick={() => onNavigate('sales')}
              className="text-xs text-[#007AFF] hover:underline font-medium"
            >
              ดูทั้งหมด
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200/80 dark:border-neutral-800 text-neutral-500">
                  <th className="pb-2 font-medium">เลขที่ใบเสร็จ</th>
                  <th className="pb-2 font-medium">เวลาทำรายการ</th>
                  <th className="pb-2 font-medium">ชำระเงิน</th>
                  <th className="pb-2 font-medium text-right">ยอดรวม (฿)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
                {kpi?.recentSales && kpi.recentSales.length > 0 ? (
                  kpi.recentSales.map((sale: any) => (
                    <tr key={sale.sale_id} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                      <td className="py-2.5 font-medium text-[#007AFF]">
                        {sale.sale_id}
                      </td>
                      <td className="py-2.5 text-neutral-600 dark:text-neutral-400">
                        {sale.sale_datetime.substring(11, 19)}
                      </td>
                      <td className="py-2.5 font-sans">
                        <span className="text-[11px] text-neutral-700 dark:text-neutral-300">
                          {sale.payment_method === 'CASH' ? 'เงินสด' : 'โอนเงิน'}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-semibold text-neutral-900 dark:text-white">
                        ฿{Number(sale.grand_total).toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-neutral-400 font-sans">
                      ยังไม่มีรายการขายในระบบ
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Warning List */}
        <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                สินค้าที่ต้องสั่งซื้อเพิ่ม (Low Stock)
              </h3>
              <p className="text-[11px] text-neutral-500">
                จำนวนคงเหลือน้อยกว่าหรือเท่ากับจุดสั่งซื้อซ้ำ
              </p>
            </div>
            <button
              onClick={() => onNavigate('purchases')}
              className="flex items-center gap-1 text-xs text-[#007AFF] hover:underline font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เปิดใบสั่งซื้อ</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {kpi?.lowStockProducts && kpi.lowStockProducts.length > 0 ? (
              kpi.lowStockProducts.map((p: any) => (
                <div
                  key={p.product_id}
                  className="p-3 rounded-xl border border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/50 dark:bg-neutral-800/30 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <div className="font-medium text-neutral-900 dark:text-white truncate">
                      {p.product_name}
                    </div>
                    <div className="text-[11px] text-neutral-500 flex items-center gap-2 mt-0.5">
                      <span>รหัส: {p.product_id}</span>
                      <span>·</span>
                      <span>{p.supplier_name}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-amber-600 dark:text-amber-400">
                      เหลือ {p.stock_qty} ชิ้น
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      จุดสั่งซื้อ: {p.reorder_point} ชิ้น
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-neutral-400">
                <CheckCircle className="w-6 h-6 text-[#347A59] mx-auto mb-2 opacity-60" />
                สต็อกสินค้าทุกรายการอยู่ในระดับที่ปลอดภัย
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
