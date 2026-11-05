import React, { useState, useEffect } from 'react';
import {
  Plus, Search, Filter, Edit2, Trash2, RefreshCw, AlertCircle,
  CheckCircle2, X, Package
} from 'lucide-react';
import { Product, Supplier, Category } from '../../types';
import { apiClient } from '../../services/apiClient';

export const ProductsView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [selectedSup, setSelectedSup] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  // Form Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [formData, setFormData] = useState<Partial<Product>>({
    product_id: '',
    product_name: '',
    unit_price: 20,
    stock_qty: 10,
    reorder_point: 5,
    supplier_id: '',
    category_id: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirmation
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, sups, cats] = await Promise.all([
        apiClient.getProducts({
          search: search || undefined,
          category_id: selectedCat || undefined,
          supplier_id: selectedSup || undefined,
          low_stock: onlyLowStock
        }),
        apiClient.getSuppliers(),
        apiClient.getCategories()
      ]);
      setProducts(prods);
      setSuppliers(sups);
      setCategories(cats);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedCat, selectedSup, onlyLowStock]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleOpenCreate = () => {
    setModalMode('create');
    setFormData({
      product_id: `PRD-${String(products.length + 1).padStart(3, '0')}`,
      product_name: '',
      unit_price: 25.00,
      stock_qty: 20,
      reorder_point: 5,
      supplier_id: suppliers[0]?.supplier_id || '',
      category_id: categories[0]?.category_id || ''
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setModalMode('edit');
    setFormData({ ...p });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      if (modalMode === 'create') {
        const res = await apiClient.createProduct(formData);
        setSuccessMsg(res.message);
      } else {
        const res = await apiClient.updateProduct(formData.product_id!, formData);
        setSuccessMsg(res.message);
      }
      setIsModalOpen(false);
      loadData();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    setError(null);
    try {
      const res = await apiClient.deleteProduct(id);
      setSuccessMsg(res.message);
      setDeleteId(null);
      loadData();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setError(err.message);
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            จัดการรายการสินค้า (Products CRUD)
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            ตาราง PRODUCT บังคับ Referential Integrity ด้วย Foreign Key ไปยัง SUPPLIER และ CATEGORY
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มสินค้าใหม่</span>
          </button>
          <button
            onClick={loadData}
            className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
            title="รีเฟรชข้อมูล"
            aria-label="รีเฟรชข้อมูล"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Feedback Messages */}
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

      {/* Search and Filters Bar */}
      <div className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs flex flex-col md:flex-row items-stretch md:items-center gap-3 text-xs">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อสินค้า หรือ รหัสสินค้า..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 focus:outline-none focus:border-[#007AFF] text-xs text-neutral-900 dark:text-white"
          />
        </form>

        {/* Category Filter */}
        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          aria-label="กรองตามหมวดหมู่"
          className="px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 text-xs"
        >
          <option value="">ทุกหมวดหมู่ (All Categories)</option>
          {categories.map((c) => (
            <option key={c.category_id} value={c.category_id}>
              {c.category_name}
            </option>
          ))}
        </select>

        {/* Supplier Filter */}
        <select
          value={selectedSup}
          onChange={(e) => setSelectedSup(e.target.value)}
          aria-label="กรองตามผู้จัดจำหน่าย"
          className="px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 text-xs"
        >
          <option value="">ทุกผู้จัดจำหน่าย (All Suppliers)</option>
          {suppliers.map((s) => (
            <option key={s.supplier_id} value={s.supplier_id}>
              {s.supplier_name}
            </option>
          ))}
        </select>

        {/* Low Stock Toggle */}
        <label className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 text-xs">
          <input
            type="checkbox"
            checked={onlyLowStock}
            onChange={(e) => setOnlyLowStock(e.target.checked)}
            className="rounded border-neutral-300 text-[#007AFF] focus:ring-0"
          />
          <span>เฉพาะสินค้าใกล้หมด</span>
        </label>
      </div>

      {/* Products Table */}
      <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 text-neutral-500">
                <th className="py-3 px-4 font-semibold">รหัสสินค้า</th>
                <th className="py-3 px-4 font-semibold">ชื่อสินค้า</th>
                <th className="py-3 px-4 font-semibold">หมวดหมู่</th>
                <th className="py-3 px-4 font-semibold">ผู้จัดจำหน่าย</th>
                <th className="py-3 px-4 font-semibold text-right">ราคาขาย (฿)</th>
                <th className="py-3 px-4 font-semibold text-right">คงเหลือ</th>
                <th className="py-3 px-4 font-semibold text-right">จุดสั่งซื้อ</th>
                <th className="py-3 px-4 font-semibold text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
              {products.length > 0 ? (
                products.map((p) => {
                  const isLow = p.stock_qty <= p.reorder_point;
                  const isOut = p.stock_qty === 0;
                  return (
                    <tr key={p.product_id} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                      <td className="py-3 px-4 font-semibold text-[#007AFF]">
                        {p.product_id}
                      </td>
                      <td className="py-3 px-4 font-sans font-medium text-neutral-900 dark:text-white">
                        {p.product_name}
                      </td>
                      <td className="py-3 px-4 font-sans text-neutral-600 dark:text-neutral-400">
                        {p.category_name}
                      </td>
                      <td className="py-3 px-4 font-sans text-neutral-600 dark:text-neutral-400 truncate max-w-[180px]">
                        {p.supplier_name}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-neutral-900 dark:text-white">
                        ฿{Number(p.unit_price).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className={`font-bold ${isOut ? 'text-red-500' : isLow ? 'text-amber-500' : 'text-neutral-800 dark:text-neutral-200'}`}>
                          {p.stock_qty}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-neutral-500">
                        {p.reorder_point}
                      </td>
                      <td className="py-3 px-4 text-center font-sans">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
                            title="แก้ไขสินค้า"
                            aria-label={`แก้ไขสินค้า ${p.product_name}`}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteId(p.product_id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-500"
                            title="ลบสินค้า"
                            aria-label={`ลบสินค้า ${p.product_name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-neutral-400 font-sans">
                    ไม่พบรายการสินค้าที่ตรงกับเงื่อนไข
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal Sheet */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => !submitting && setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                {modalMode === 'create' ? 'เพิ่มสินค้าใหม่ (INSERT INTO PRODUCT)' : 'แก้ไขข้อมูลสินค้า (UPDATE PRODUCT)'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                    รหัสสินค้า (Primary Key) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={modalMode === 'edit'}
                    value={formData.product_id}
                    onChange={(e) => setFormData({ ...formData, product_id: e.target.value.toUpperCase() })}
                    placeholder="เช่น PRD-015"
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 font-mono disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                    ราคาขาย (฿) (CHECK ≥ 0) *
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    min="0"
                    required
                    value={formData.unit_price}
                    onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                  ชื่อสินค้า (product_name) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  placeholder="เช่น ขนมปังกรอบรสเนยสด"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                    หมวดหมู่ (FK → CATEGORY) *
                  </label>
                  <select
                    required
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                  >
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.category_id}>
                        {c.category_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                    ผู้จัดจำหน่าย (FK → SUPPLIER) *
                  </label>
                  <select
                    required
                    value={formData.supplier_id}
                    onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                  >
                    {suppliers.map((s) => (
                      <option key={s.supplier_id} value={s.supplier_id}>
                        {s.supplier_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                    สต็อกคงเหลือ (stock_qty)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stock_qty}
                    onChange={(e) => setFormData({ ...formData, stock_qty: parseInt(e.target.value, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1 font-medium">
                    จุดสั่งซื้อซ้ำ (reorder_point)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.reorder_point}
                    onChange={(e) => setFormData({ ...formData, reorder_point: parseInt(e.target.value, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold"
                >
                  {submitting ? 'กำลังบันทึกลงฐานข้อมูล...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => !deleting && setDeleteId(null)} />
          <div className="relative w-full max-w-sm bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800 text-xs">
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white mb-2">
              ยืนยันการลบสินค้า {deleteId}?
            </h3>
            <p className="text-neutral-500 mb-4">
              หากสินค้านี้ถูกอ้างอิงในประวัติการสั่งซื้อ (PURCHASE_ITEM) หรือใบเสร็จขาย (SALE_ITEM) ระบบจะไม่อนุญาตให้ลบ เพื่อรักษาความถูกต้องของข้อมูล (Referential Integrity Rule #14)
            </p>
            <div className="flex justify-end gap-2">
              <button
                disabled={deleting}
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 font-medium"
              >
                ยกเลิก
              </button>
              <button
                disabled={deleting}
                onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold"
              >
                {deleting ? 'กำลังลบ...' : 'ยืนยันการลบ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
