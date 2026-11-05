import React, { useState, useEffect } from 'react';
import { Layers, RefreshCw, AlertTriangle, CheckCircle, PackageX, Search } from 'lucide-react';
import { apiClient } from '../../services/apiClient';

export const InventoryView: React.FC = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'LOW' | 'OUT'>('ALL');
  const [search, setSearch] = useState('');

  const loadInventory = async () => {
    setLoading(true);
    try {
      const data = await apiClient.getInventory();
      setInventory(data);
    } catch {
      // Handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const totalValue = inventory.reduce((sum, item) => sum + (item.inventory_value || 0), 0);
  const totalStockUnits = inventory.reduce((sum, item) => sum + (item.stock_qty || 0), 0);

  const filtered = inventory.filter((item) => {
    if (filter === 'LOW' && item.stock_status !== 'LOW_STOCK') return false;
    if (filter === 'OUT' && item.stock_status !== 'OUT_OF_STOCK') return false;
    if (search) {
      const q = search.toLowerCase();
      return item.product_name.toLowerCase().includes(q) || item.product_id.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            คลังสินค้าแบบเรียลไทม์ (Live Inventory)
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            ยอดคงเหลือในตาราง PRODUCT อัปเดตจากการรับสินค้า (Receiving) และการขาย (Sales) ผ่าน Atomic Transactions
          </p>
        </div>

        <button
          onClick={loadInventory}
          className="self-start p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 text-neutral-600 dark:text-neutral-300"
          title="รีเฟรชข้อมูล"
          aria-label="รีเฟรชข้อมูล"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs">
          <div className="text-xs text-neutral-500 font-medium mb-1">จำนวนหน่วยสินค้าในคลัง</div>
          <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white">
            {totalStockUnits.toLocaleString()} <span className="text-xs font-sans font-normal text-neutral-400">ชิ้น</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs">
          <div className="text-xs text-neutral-500 font-medium mb-1">มูลค่าสินค้าในคลังตามราคาขาย</div>
          <div className="text-2xl font-bold font-mono text-[#007AFF]">
            ฿{totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs">
          <div className="text-xs text-neutral-500 font-medium mb-1">สินค้าที่ต้องการสั่งซื้อด่วน</div>
          <div className="text-2xl font-bold font-mono text-[#FF9500]">
            {inventory.filter((i) => i.stock_status === 'LOW_STOCK' || i.stock_status === 'OUT_OF_STOCK').length} <span className="text-xs font-sans font-normal text-neutral-400">รายการ</span>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
              filter === 'ALL'
                ? 'bg-[#007AFF] text-white'
                : 'bg-white dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50'
            }`}
          >
            ทั้งหมด ({inventory.length})
          </button>
          <button
            onClick={() => setFilter('LOW')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
              filter === 'LOW'
                ? 'bg-amber-500 text-white'
                : 'bg-white dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50'
            }`}
          >
            สินค้าใกล้หมด ({inventory.filter((i) => i.stock_status === 'LOW_STOCK').length})
          </button>
          <button
            onClick={() => setFilter('OUT')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
              filter === 'OUT'
                ? 'bg-red-500 text-white'
                : 'bg-white dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50'
            }`}
          >
            สินค้าหมดสต็อก ({inventory.filter((i) => i.stock_status === 'OUT_OF_STOCK').length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อสินค้า..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1C1C1E] text-xs"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 text-neutral-500">
                <th className="py-3 px-4 font-semibold">รหัสสินค้า</th>
                <th className="py-3 px-4 font-semibold">ชื่อสินค้า</th>
                <th className="py-3 px-4 font-semibold">หมวดหมู่</th>
                <th className="py-3 px-4 font-semibold">ผู้จัดจำหน่าย</th>
                <th className="py-3 px-4 font-semibold text-right">สต็อกปัจจุบัน</th>
                <th className="py-3 px-4 font-semibold text-right">จุดสั่งซื้อ</th>
                <th className="py-3 px-4 font-semibold text-right">มูลค่ารวม (฿)</th>
                <th className="py-3 px-4 font-semibold text-center">สถานะสต็อก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
              {filtered.map((item) => (
                <tr key={item.product_id} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                  <td className="py-3 px-4 font-semibold text-[#007AFF]">{item.product_id}</td>
                  <td className="py-3 px-4 font-sans font-medium text-neutral-900 dark:text-white">
                    {item.product_name}
                  </td>
                  <td className="py-3 px-4 font-sans text-neutral-500">{item.category_name}</td>
                  <td className="py-3 px-4 font-sans text-neutral-500 truncate max-w-[150px]">{item.supplier_name}</td>
                  <td className="py-3 px-4 text-right font-bold text-neutral-900 dark:text-white">
                    {item.stock_qty}
                  </td>
                  <td className="py-3 px-4 text-right text-neutral-400">{item.reorder_point}</td>
                  <td className="py-3 px-4 text-right font-semibold text-neutral-800 dark:text-neutral-200">
                    ฿{Number(item.inventory_value).toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-center font-sans">
                    {item.stock_status === 'OUT_OF_STOCK' ? (
                      <span className="text-xs font-semibold text-red-500">
                        สินค้าหมด
                      </span>
                    ) : item.stock_status === 'LOW_STOCK' ? (
                      <span className="text-xs font-semibold text-amber-500">
                        ควรสั่งซื้อเพิ่ม
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#34C759]">
                        ปกติ
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
