import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw, AlertCircle, CheckCircle2, Trash2, Edit2, Truck, Phone, MapPin, X } from 'lucide-react';
import { Supplier } from '../../types';
import { apiClient } from '../../services/apiClient';

export const SuppliersView: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Supplier>>({
    supplier_id: '',
    supplier_name: '',
    phone: '',
    address: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadSuppliers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getSuppliers();
      setSuppliers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const handleOpenCreate = () => {
    setFormData({
      supplier_id: `SUP-${String(suppliers.length + 1).padStart(2, '0')}`,
      supplier_name: '',
      phone: '',
      address: ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.createSupplier(formData);
      setSuccessMsg(res.message);
      setIsModalOpen(false);
      loadSuppliers();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const res = await apiClient.deleteSupplier(id);
      setSuccessMsg(res.message);
      setDeleteId(null);
      loadSuppliers();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setError(err.message);
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            จัดการผู้จัดจำหน่าย (Suppliers)
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            ตาราง SUPPLIER: 1 Supplier จัดจำหน่ายสินค้าได้หลายรายการ (1:N Product)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มผู้จัดจำหน่าย</span>
          </button>
          <button
            onClick={loadSuppliers}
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

      {/* Supplier Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map((s) => (
          <div
            key={s.supplier_id}
            className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-[#007AFF]">
                  {s.supplier_id}
                </span>
                <button
                  onClick={() => setDeleteId(s.supplier_id)}
                  className="p-1 rounded-lg hover:bg-red-50 text-neutral-400 hover:text-red-500 transition-colors"
                  title="ลบผู้จัดจำหน่าย"
                  aria-label={`ลบผู้จัดจำหน่าย ${s.supplier_name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <h3 className="font-semibold text-sm text-neutral-900 dark:text-white mb-2 leading-tight">
                {s.supplier_name}
              </h3>

              <div className="space-y-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                  <span className="font-mono">{s.phone}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-neutral-400 mt-0.5" />
                  <span className="line-clamp-2">{s.address}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-500">
              <div>
                สินค้าที่จัดจำหน่าย: <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">{s.product_count || 0}</span> รายการ
              </div>
              <div>
                ใบสั่งซื้อ: <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">{s.purchase_order_count || 0}</span> ใบ
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => !submitting && setIsModalOpen(false)} />
          <div className="relative w-full max-w-md bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800 mb-4">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                เพิ่มผู้จัดจำหน่าย (INSERT INTO SUPPLIER)
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                  รหัสผู้จัดจำหน่าย (Primary Key) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.supplier_id}
                  onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value.toUpperCase() })}
                  placeholder="เช่น SUP-04"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 font-mono"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                  ชื่อบริษัท / ผู้จัดจำหน่าย *
                </label>
                <input
                  type="text"
                  required
                  value={formData.supplier_name}
                  onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })}
                  placeholder="เช่น บจก. นิวเจเนอเรชั่น สแน็คส์"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                  เบอร์โทรศัพท์ติดต่อ *
                </label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="02-xxx-xxxx"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 font-mono"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                  ที่อยู่
                </label>
                <textarea
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="ที่อยู่สำนักงาน / คลังสินค้า..."
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-200 hover:bg-neutral-100 font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold"
                >
                  {submitting ? 'กำลังบันทึก...' : 'บันทึกผู้จัดจำหน่าย'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setDeleteId(null)} />
          <div className="relative w-full max-w-sm bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800 text-xs">
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white mb-2">
              ยืนยันการลบผู้จัดจำหน่าย {deleteId}?
            </h3>
            <p className="text-neutral-500 mb-4">
              หากมีสินค้าหรือใบสั่งซื้อที่อ้างอิงผู้จัดจำหน่ายนี้ ฐานข้อมูลจะปฏิเสธการลบอัตโนมัติเพื่อป้องกัน Foreign Key Violation
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 rounded-xl border border-neutral-200">
                ยกเลิก
              </button>
              <button onClick={() => handleDelete(deleteId)} className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold">
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
