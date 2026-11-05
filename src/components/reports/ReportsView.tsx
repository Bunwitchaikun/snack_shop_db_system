import React, { useState, useEffect } from 'react';
import { BarChart3, Download, RefreshCw, FileSpreadsheet } from 'lucide-react';
import { apiClient } from '../../services/apiClient';

export const ReportsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sales' | 'daily' | 'purchases'>('sales');
  const [salesReport, setSalesReport] = useState<{ productSales: any[]; dailySales: any[] }>({ productSales: [], dailySales: [] });
  const [purchasesReport, setPurchasesReport] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const [sales, purchases] = await Promise.all([
        apiClient.getSalesReport(),
        apiClient.getPurchasesReport()
      ]);
      setSalesReport(sales);
      setPurchasesReport(purchases);
    } catch {
      // Handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  // Export to CSV with UTF-8 BOM
  const exportCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent = '\uFEFF' + [
      headers.join(','),
      ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = () => {
    if (activeTab === 'sales') {
      exportCsv(
        'snack_sales_by_product',
        ['รหัสสินค้า', 'ชื่อสินค้า', 'หมวดหมู่', 'จำนวนชิ้นที่ขายได้', 'ยอดขายรวม (บาท)', 'จำนวนออเดอร์'],
        salesReport.productSales.map(r => [r.product_id, r.product_name, r.category_name, r.total_units_sold, r.total_revenue, r.orders_count])
      );
    } else if (activeTab === 'daily') {
      exportCsv(
        'snack_daily_sales',
        ['วันที่', 'จำนวนใบเสร็จ', 'ยอดขายรวมต่อวัน (บาท)'],
        salesReport.dailySales.map(r => [r.sale_date, r.receipt_count, r.daily_revenue])
      );
    } else {
      exportCsv(
        'snack_purchases_by_supplier',
        ['รหัสผู้จัดจำหน่าย', 'ชื่อบริษัท', 'จำนวนใบสั่งซื้อ (PO)', 'ยอดรับสินค้าเข้าคลังแล้ว (บาท)', 'ยอดรอรับสินค้า (บาท)'],
        purchasesReport.map(r => [r.supplier_id, r.supplier_name, r.total_po_count, r.total_received_spent, r.total_pending_spent])
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            รายงานวิเคราะห์จาก SQL (Analytical Reports)
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            คำนวณแบบสดด้วย SQL JOIN, GROUP BY, SUM(), COUNT() จากประวัติรายการในฐานข้อมูลจริง
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>ส่งออก CSV (Excel UTF-8)</span>
          </button>
          <button
            onClick={loadReports}
            className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 text-neutral-600 dark:text-neutral-300"
            title="รีเฟรชรายงาน"
            aria-label="รีเฟรชข้อมูล"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 text-xs">
        <button
          onClick={() => setActiveTab('sales')}
          className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
            activeTab === 'sales'
              ? 'bg-[#007AFF] text-white shadow-xs'
              : 'bg-white dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
          }`}
        >
          ยอดขายตามรายการสินค้า
        </button>
        <button
          onClick={() => setActiveTab('daily')}
          className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
            activeTab === 'daily'
              ? 'bg-[#007AFF] text-white shadow-xs'
              : 'bg-white dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
          }`}
        >
          สรุปยอดขายรายวัน
        </button>
        <button
          onClick={() => setActiveTab('purchases')}
          className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
            activeTab === 'purchases'
              ? 'bg-[#007AFF] text-white shadow-xs'
              : 'bg-white dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
          }`}
        >
          ยอดจัดซื้อตามผู้จัดจำหน่าย
        </button>
      </div>

      {/* Table Content */}
      <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs overflow-hidden">
        {activeTab === 'sales' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 text-neutral-500">
                  <th className="py-3 px-4 font-semibold">รหัสสินค้า</th>
                  <th className="py-3 px-4 font-semibold">ชื่อสินค้า</th>
                  <th className="py-3 px-4 font-semibold">หมวดหมู่</th>
                  <th className="py-3 px-4 font-semibold text-right">จำนวนที่ขายได้</th>
                  <th className="py-3 px-4 font-semibold text-right">จำนวนออเดอร์</th>
                  <th className="py-3 px-4 font-semibold text-right">ยอดขายรวม (฿)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
                {salesReport.productSales.map((r) => (
                  <tr key={r.product_id} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                    <td className="py-3 px-4 font-semibold text-[#007AFF]">{r.product_id}</td>
                    <td className="py-3 px-4 font-sans font-medium text-neutral-900 dark:text-white">
                      {r.product_name}
                    </td>
                    <td className="py-3 px-4 font-sans text-neutral-500">{r.category_name}</td>
                    <td className="py-3 px-4 text-right">{r.total_units_sold} ชิ้น</td>
                    <td className="py-3 px-4 text-right text-neutral-500">{r.orders_count}</td>
                    <td className="py-3 px-4 text-right font-bold text-neutral-900 dark:text-white">
                      ฿{Number(r.total_revenue).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'daily' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 text-neutral-500">
                  <th className="py-3 px-4 font-semibold">วันที่ (YYYY-MM-DD)</th>
                  <th className="py-3 px-4 font-semibold text-right">จำนวนใบเสร็จที่ออก</th>
                  <th className="py-3 px-4 font-semibold text-right">ยอดขายรวมต่อวัน (฿)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
                {salesReport.dailySales.map((r) => (
                  <tr key={r.sale_date} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                    <td className="py-3 px-4 font-semibold text-[#007AFF]">{r.sale_date}</td>
                    <td className="py-3 px-4 text-right font-sans">{r.receipt_count} ใบ</td>
                    <td className="py-3 px-4 text-right font-bold text-neutral-900 dark:text-white">
                      ฿{Number(r.daily_revenue).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'purchases' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 text-neutral-500">
                  <th className="py-3 px-4 font-semibold">รหัสผู้จัดจำหน่าย</th>
                  <th className="py-3 px-4 font-semibold">ชื่อบริษัท</th>
                  <th className="py-3 px-4 font-semibold text-right">จำนวนใบสั่งซื้อ</th>
                  <th className="py-3 px-4 font-semibold text-right">ยอดรับเข้าคลังแล้ว (฿)</th>
                  <th className="py-3 px-4 font-semibold text-right">ยอดรอรับเข้าคลัง (฿)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
                {purchasesReport.map((r) => (
                  <tr key={r.supplier_id} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                    <td className="py-3 px-4 font-semibold text-[#007AFF]">{r.supplier_id}</td>
                    <td className="py-3 px-4 font-sans font-medium text-neutral-900 dark:text-white">
                      {r.supplier_name}
                    </td>
                    <td className="py-3 px-4 text-right">{r.total_po_count} ใบ</td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      ฿{Number(r.total_received_spent).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right text-amber-500">
                      ฿{Number(r.total_pending_spent).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
