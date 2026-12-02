import React, { useState, useEffect } from 'react';
import {
  Plus, RefreshCw, AlertCircle, CheckCircle2, ShoppingCart,
  FileCheck, Truck, ChevronRight, X, Calendar, User, Package
} from 'lucide-react';
import { PurchaseOrder, Supplier, Product, Employee } from '../../types';
import { apiClient } from '../../services/apiClient';

export const PurchasesView: React.FC = () => {
  const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Status Filter
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Detail Modal
  const [selectedPo, setSelectedPo] = useState<PurchaseOrder | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Create PO Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createSupplierId, setCreateSupplierId] = useState('');
  const [createEmployeeId, setCreateEmployeeId] = useState('');
  const [poLines, setPoLines] = useState<Array<{ product_id: string; quantity: number; cost_price: number }>>([]);
  const [submittingPo, setSubmittingPo] = useState(false);

  // Receive Goods Modal
  const [receivePoId, setReceivePoId] = useState<string | null>(null);
  const [supplierNoteNo, setSupplierNoteNo] = useState('');
  const [receiveEmployeeId, setReceiveEmployeeId] = useState('');
  const [submittingReceive, setSubmittingReceive] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    const results = await Promise.allSettled([
      apiClient.getPurchases().then(setPurchases),
      apiClient.getSuppliers().then((rows) => {
        setSuppliers(rows);
        setCreateSupplierId((id) => rows.some((row) => row.supplier_id === id) ? id : rows[0]?.supplier_id ?? '');
      }),
      apiClient.getProducts().then(setProducts),
      apiClient.getEmployees().then((rows) => {
        setEmployees(rows);
        const selectEmployee = (id: string) => rows.some((row) => row.employee_id === id) ? id : rows[0]?.employee_id ?? '';
        setCreateEmployeeId(selectEmployee);
        setReceiveEmployeeId(selectEmployee);
      }),
    ]);
    const failures = results.filter((result) => result.status === 'rejected');
    if (failures.length) setError(failures.map((failure) => failure.reason?.message ?? String(failure.reason)).join(' · '));
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOpenDetail = async (id: string) => {
    setLoadingDetail(true);
    try {
      const po = await apiClient.getPurchase(id);
      setSelectedPo(po);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleOpenCreate = () => {
    const defaultSup = suppliers[0]?.supplier_id || '';
    setCreateSupplierId(defaultSup);
    // Find products belonging to this supplier
    const supProducts = products.filter(p => p.supplier_id === defaultSup);
    if (supProducts.length > 0) {
      setPoLines([{ product_id: supProducts[0].product_id, quantity: 20, cost_price: Math.round(supProducts[0].unit_price * 0.7) }]);
    } else {
      setPoLines([]);
    }
    setIsCreateOpen(true);
  };

  const handleSupplierChange = (supId: string) => {
    setCreateSupplierId(supId);
    // Enforce Rule #5: Products on PO must belong to this supplier
    const supProducts = products.filter(p => p.supplier_id === supId);
    if (supProducts.length > 0) {
      setPoLines([{ product_id: supProducts[0].product_id, quantity: 20, cost_price: Math.round(supProducts[0].unit_price * 0.7) }]);
    } else {
      setPoLines([]);
    }
  };

  const handleAddLine = () => {
    const supProducts = products.filter(p => p.supplier_id === createSupplierId);
    const existingIds = new Set(poLines.map(l => l.product_id));
    const available = supProducts.find(p => !existingIds.has(p.product_id));
    if (available) {
      setPoLines([...poLines, { product_id: available.product_id, quantity: 10, cost_price: Math.round(available.unit_price * 0.7) }]);
    }
  };

  const handleRemoveLine = (idx: number) => {
    setPoLines(poLines.filter((_, i) => i !== idx));
  };

  const handleCreatePoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (poLines.length === 0) {
      setError('ต้องมีรายการสินค้าอย่างน้อย 1 รายการ');
      return;
    }
    setSubmittingPo(true);
    setError(null);
    try {
      const res = await apiClient.createPurchase({
        supplier_id: createSupplierId,
        employee_id: createEmployeeId,
        items: poLines
      });
      setSuccessMsg(`สร้างใบสั่งซื้อ ${res.purchase_id} สำเร็จ`);
      setIsCreateOpen(false);
      loadAll();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmittingPo(false);
    }
  };

  const handleOpenReceive = (po: PurchaseOrder) => {
    setReceivePoId(po.purchase_id);
    setSupplierNoteNo(`INV-${po.supplier_id}-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const handleReceiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivePoId || !supplierNoteNo) return;
    setSubmittingReceive(true);
    setError(null);
    try {
      const res = await apiClient.receivePurchase(receivePoId, {
        supplier_note_no: supplierNoteNo,
        employee_id: receiveEmployeeId
      });
      setSuccessMsg(`รับสินค้าเข้าคลังและปรับปรุงสต็อกสำเร็จ! (สร้างใบส่งของ ${res.delivery_id})`);
      setReceivePoId(null);
      if (selectedPo && selectedPo.purchase_id === receivePoId) {
        handleOpenDetail(receivePoId);
      }
      loadAll();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmittingReceive(false);
    }
  };

  const filteredPurchases = purchases.filter(p => {
    if (statusFilter === 'ALL') return true;
    return p.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            สั่งซื้อและรับสินค้าเข้าคลัง (Purchases & Receiving)
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            ตาราง PURCHASE_ORDER, PURCHASE_ITEM, DELIVERY_NOTE: จัดการ Transaction รับสินค้าเข้าคลังอย่างปลอดภัย
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>สร้างใบสั่งซื้อ (PO)</span>
          </button>
          <button
            onClick={loadAll}
            className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 text-neutral-600 dark:text-neutral-300"
            title="รีเฟรชข้อมูล"
            aria-label="รีเฟรชข้อมูล"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-xs">
        {['ALL', 'ORDERED', 'RECEIVED', 'DRAFT', 'CANCELLED'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
              statusFilter === st
                ? 'bg-[#007AFF] text-white shadow-xs'
                : 'bg-white dark:bg-[#1C1C1E] border border-neutral-200/80 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50'
            }`}
          >
            {st === 'ALL' ? 'ทั้งหมด' : st === 'ORDERED' ? 'สั่งซื้อแล้ว (รอรับ)' : st === 'RECEIVED' ? 'รับเข้าคลังแล้ว' : st}
          </button>
        ))}
      </div>

      {/* Purchase Orders Table */}
      <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 text-neutral-500">
                <th className="py-3 px-4 font-semibold">เลขที่ PO</th>
                <th className="py-3 px-4 font-semibold">วันที่สั่งซื้อ</th>
                <th className="py-3 px-4 font-semibold">ผู้จัดจำหน่าย</th>
                <th className="py-3 px-4 font-semibold">สถานะ</th>
                <th className="py-3 px-4 font-semibold text-right">จำนวนรายการ</th>
                <th className="py-3 px-4 font-semibold text-right">ยอดเงินรวม (฿)</th>
                <th className="py-3 px-4 font-semibold text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
              {filteredPurchases.length > 0 ? (
                filteredPurchases.map((po) => {
                  const isReceived = po.status === 'RECEIVED';
                  return (
                    <tr key={po.purchase_id} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                      <td className="py-3 px-4 font-semibold text-[#007AFF]">
                        {po.purchase_id}
                      </td>
                      <td className="py-3 px-4 text-neutral-600 dark:text-neutral-400">
                        {po.purchase_date.substring(0, 16)}
                      </td>
                      <td className="py-3 px-4 font-sans font-medium text-neutral-900 dark:text-white">
                        {po.supplier_name}
                      </td>
                      <td className="py-3 px-4 font-sans">
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                          isReceived ? 'text-[#34C759]' : po.status === 'ORDERED' ? 'text-amber-500' : 'text-neutral-500'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isReceived ? 'bg-[#34C759]' : po.status === 'ORDERED' ? 'bg-amber-500' : 'bg-neutral-400'
                          }`} />
                          {isReceived ? 'รับเข้าคลังแล้ว' : po.status === 'ORDERED' ? 'รอรับสินค้า' : po.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-neutral-700 dark:text-neutral-300">
                        {po.line_count} รายการ
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-neutral-900 dark:text-white">
                        ฿{Number(po.total_amount).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center font-sans">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenDetail(po.purchase_id)}
                            className="px-2.5 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 text-[11px] font-medium"
                          >
                            ดูรายละเอียด
                          </button>

                          {!isReceived && po.status === 'ORDERED' && (
                            <button
                              onClick={() => handleOpenReceive(po)}
                              className="px-2.5 py-1 rounded-lg bg-[#34C759] hover:bg-[#2EB84E] text-white text-[11px] font-semibold shadow-xs"
                            >
                              รับเข้าคลัง
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-neutral-400 font-sans">
                    ไม่มีรายการใบสั่งซื้อในสถานะนี้
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PO Detail Modal */}
      {selectedPo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setSelectedPo(null)} />
          <div className="relative w-full max-w-2xl bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <span>ใบสั่งซื้อ {selectedPo.purchase_id}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-md ${
                    selectedPo.status === 'RECEIVED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}>
                    {selectedPo.status}
                  </span>
                </h3>
                <p className="text-neutral-500 text-[11px] mt-0.5">
                  สั่งซื้อเมื่อ: {selectedPo.purchase_date} โดย {selectedPo.employee_name}
                </p>
              </div>
              <button onClick={() => setSelectedPo(null)} className="text-neutral-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 flex justify-between">
              <div>
                <div className="text-[11px] text-neutral-400">ผู้จัดจำหน่าย (SUPPLIER)</div>
                <div className="font-semibold text-neutral-900 dark:text-white">{selectedPo.supplier_name}</div>
                <div className="text-[11px] text-neutral-500 font-mono">{selectedPo.supplier_phone}</div>
              </div>

              {selectedPo.delivery_id && (
                <div className="text-right">
                  <div className="text-[11px] text-emerald-600 font-semibold">ใบส่งของ (DELIVERY_NOTE)</div>
                  <div className="font-mono font-bold text-neutral-900 dark:text-white">{selectedPo.delivery_id}</div>
                  <div className="text-[10px] text-neutral-500">เลขที่ผู้ขาย: {selectedPo.supplier_note_no}</div>
                  <div className="text-[10px] text-neutral-500">รับโดย: {selectedPo.received_by_name} ({selectedPo.received_at?.substring(0, 16)})</div>
                </div>
              )}
            </div>

            {/* Line items table */}
            <div className="overflow-x-auto border border-neutral-200 dark:border-neutral-800 rounded-xl mb-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                    <th className="py-2 px-3">ลำดับ</th>
                    <th className="py-2 px-3">รหัสสินค้า</th>
                    <th className="py-2 px-3">ชื่อสินค้า</th>
                    <th className="py-2 px-3 text-right">จำนวนสั่งซื้อ</th>
                    <th className="py-2 px-3 text-right">ราคาทุน (฿)</th>
                    <th className="py-2 px-3 text-right">รวมเป็นเงิน (฿)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 font-mono">
                  {selectedPo.items?.map((it) => (
                    <tr key={it.line_no}>
                      <td className="py-2 px-3 text-neutral-400">{it.line_no}</td>
                      <td className="py-2 px-3 font-semibold text-[#007AFF]">{it.product_id}</td>
                      <td className="py-2 px-3 font-sans">{it.product_name}</td>
                      <td className="py-2 px-3 text-right font-bold">{it.quantity}</td>
                      <td className="py-2 px-3 text-right">฿{Number(it.cost_price).toFixed(2)}</td>
                      <td className="py-2 px-3 text-right font-bold text-neutral-900 dark:text-white">
                        ฿{(it.quantity * it.cost_price).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-neutral-500">
                รวมทั้งหมด <span className="font-bold text-neutral-900 dark:text-white font-mono">{selectedPo.items?.length || 0}</span> รายการ
              </div>
              <div className="flex items-center gap-3">
                {selectedPo.status === 'ORDERED' && (
                  <button
                    onClick={() => {
                      handleOpenReceive(selectedPo);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#34C759] hover:bg-[#2EB84E] text-white font-semibold shadow-xs"
                  >
                    รับสินค้าเข้าคลังทันที
                  </button>
                )}
                <button
                  onClick={() => setSelectedPo(null)}
                  className="px-4 py-2 rounded-xl border border-neutral-200 hover:bg-neutral-100"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create PO Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => !submittingPo && setIsCreateOpen(false)} />
          <div className="relative w-full max-w-2xl bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800 mb-4">
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                สร้างใบสั่งซื้อใหม่ (PURCHASE_ORDER & PURCHASE_ITEM)
              </h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePoSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                    ผู้จัดจำหน่าย (SUPPLIER) *
                  </label>
                  <select
                    value={createSupplierId}
                    onChange={(e) => handleSupplierChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                  >
                    {suppliers.map((s) => (
                      <option key={s.supplier_id} value={s.supplier_id}>
                        {s.supplier_name}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-neutral-400 mt-0.5">
                    * สินค้าที่เลือกจะถูกกรองเฉพาะของผู้จัดจำหน่ายนี้เท่านั้น (Rule #5)
                  </p>
                </div>

                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                    พนักงานผู้สร้างใบสั่งซื้อ (EMPLOYEE) *
                  </label>
                  <select
                    value={createEmployeeId}
                    onChange={(e) => setCreateEmployeeId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                  >
                    {employees.map((e) => (
                      <option key={e.employee_id} value={e.employee_id}>
                        {e.employee_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Line items selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-neutral-900 dark:text-white">
                    รายการสินค้าที่สั่งซื้อ (PURCHASE_ITEM)
                  </span>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="text-xs text-[#007AFF] hover:underline font-medium"
                  >
                    + เพิ่มแถวสินค้า
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {poLines.map((line, idx) => {
                    const supProducts = products.filter(p => p.supplier_id === createSupplierId);
                    return (
                      <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800">
                        <select
                          value={line.product_id}
                          onChange={(e) => {
                            const newLines = [...poLines];
                            newLines[idx].product_id = e.target.value;
                            const prod = products.find(p => p.product_id === e.target.value);
                            if (prod) newLines[idx].cost_price = Math.round(prod.unit_price * 0.7);
                            setPoLines(newLines);
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800 text-xs"
                        >
                          {supProducts.map((p) => (
                            <option key={p.product_id} value={p.product_id}>
                              {p.product_id} - {p.product_name}
                            </option>
                          ))}
                        </select>

                        <div className="w-24">
                          <input
                            type="number"
                            min="1"
                            value={line.quantity}
                            onChange={(e) => {
                              const newLines = [...poLines];
                              newLines[idx].quantity = parseInt(e.target.value, 10) || 1;
                              setPoLines(newLines);
                            }}
                            placeholder="จำนวน"
                            className="w-full px-2 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800 font-mono text-right"
                          />
                        </div>

                        <div className="w-24">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={line.cost_price}
                            onChange={(e) => {
                              const newLines = [...poLines];
                              newLines[idx].cost_price = parseFloat(e.target.value) || 0;
                              setPoLines(newLines);
                            }}
                            placeholder="ราคาทุน"
                            className="w-full px-2 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800 font-mono text-right"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveLine(idx)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-200"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submittingPo || poLines.length === 0}
                  className="px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold"
                >
                  {submittingPo ? 'กำลังบันทึก...' : 'ยืนยันสร้างใบสั่งซื้อ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receive Goods Modal (ATOMIC TRANSACTION) */}
      {receivePoId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => !submittingReceive && setReceivePoId(null)} />
          <div className="relative w-full max-w-md bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800 mb-4">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#34C759]" />
                <span>รับสินค้าเข้าคลัง (Atomic Transaction)</span>
              </h3>
              <button onClick={() => setReceivePoId(null)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-neutral-500 mb-3 text-[11px]">
              เมื่อยืนยัน ระบบจะเริ่ม Database Transaction: บันทึกข้อมูลใบส่งของ (DELIVERY_NOTE), เพิ่มสต็อกสินค้าในตาราง PRODUCT ทุกรายการ, และปรับสถานะ PO เป็น RECEIVED ภายในทรานแซกชันเดียวกัน
            </p>

            <form onSubmit={handleReceiveSubmit} className="space-y-3">
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                  เลขที่ใบส่งของจากผู้จัดจำหน่าย (supplier_note_no) *
                </label>
                <input
                  type="text"
                  required
                  value={supplierNoteNo}
                  onChange={(e) => setSupplierNoteNo(e.target.value)}
                  placeholder="เช่น INV-SUP01-9988"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 font-mono"
                />
              </div>

              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                  พนักงานผู้ตรวจรับสินค้า (EMPLOYEE) *
                </label>
                <select
                  value={receiveEmployeeId}
                  onChange={(e) => setReceiveEmployeeId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                >
                  {employees.map((e) => (
                    <option key={e.employee_id} value={e.employee_id}>
                      {e.employee_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setReceivePoId(null)}
                  className="px-4 py-2 rounded-xl border border-neutral-200"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submittingReceive}
                  className="px-4 py-2 rounded-xl bg-[#34C759] hover:bg-[#2EB84E] text-white font-semibold"
                >
                  {submittingReceive ? 'กำลังทำ Transaction...' : 'ยืนยันรับเข้าคลัง'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
