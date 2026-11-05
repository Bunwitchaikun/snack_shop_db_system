import React, { useState, useEffect } from 'react';
import {
  Search, ShoppingCart, Plus, Minus, Trash2, CheckCircle2,
  AlertCircle, Receipt, CreditCard, Banknote, RefreshCw, X, ArrowRight
} from 'lucide-react';
import { Product, Employee, Category, Sale } from '../../types';
import { apiClient } from '../../services/apiClient';
import { getProductVisual } from '../../utils/productImages';

interface CartItem {
  product: Product;
  quantity: number;
}

export const SalesPosView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // POS State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [search, setSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [cashierId, setCashierId] = useState('');
  const [submittingCheckout, setSubmittingCheckout] = useState(false);

  // Receipt Modal
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, cats, emps] = await Promise.all([
        apiClient.getProducts(),
        apiClient.getCategories(),
        apiClient.getEmployees()
      ]);
      setProducts(prods);
      setCategories(cats);
      setEmployees(emps);
      if (emps.length > 0 && !cashierId) setCashierId(emps[0].employee_id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addToCart = (product: Product) => {
    if (product.stock_qty <= 0) {
      setError(`สินค้า '${product.product_name}' สินค้าหมดสต็อก (Out of Stock)`);
      return;
    }
    setError(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.product.product_id === product.product_id);
      if (existing) {
        if (existing.quantity >= product.stock_qty) {
          setError(`สต็อกคงเหลือมีเพียง ${product.stock_qty} ชิ้น`);
          return prev;
        }
        return prev.map((item) =>
          item.product.product_id === product.product_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setError(null);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.product_id === productId) {
            const newQty = item.quantity + delta;
            if (newQty > item.product.stock_qty) {
              setError(`สต็อกคงเหลือมีเพียง ${item.product.stock_qty} ชิ้น`);
              return item;
            }
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.product_id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const subtotal = cart.reduce((sum, item) => sum + item.quantity * item.product.unit_price, 0);
  const totalItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setSubmittingCheckout(true);
    setError(null);

    const payload = {
      employee_id: cashierId,
      payment_method: paymentMethod,
      items: cart.map((item) => ({
        product_id: item.product.product_id,
        quantity: item.quantity
      }))
    };

    try {
      const res = await apiClient.createSale(payload);
      // Fetch full receipt details
      const fullReceipt = await apiClient.getSale(res.sale_id);
      setCompletedSale(fullReceipt);
      clearCart();
      loadData(); // Fresh stock from DB
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmittingCheckout(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (selectedCat && p.category_id !== selectedCat) return false;
    if (search) {
      const query = search.toLowerCase();
      return p.product_name.toLowerCase().includes(query) || p.product_id.toLowerCase().includes(query);
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            ระบบขายหน้าร้าน (Retail POS & Atomic Checkout)
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            ตัดสต็อกสินค้าและบันทึกประวัติราคาขายแบบ Snapshot ภายใน Atomic Transaction
          </p>
        </div>

        <button
          onClick={loadData}
          className="self-start p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 text-neutral-600 dark:text-neutral-300"
          title="รีเฟรชแคตตาล็อกสินค้า"
          aria-label="รีเฟรชข้อมูล"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* POS Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Product Catalog (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search & Category Pills Bar */}
          <div className="p-3.5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อขนม หรือ รหัสสินค้า..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 focus:outline-none focus:border-[#007AFF] text-xs"
              />
            </div>

            {/* Category Segmented Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setSelectedCat('')}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors font-medium ${
                  selectedCat === ''
                    ? 'bg-[#007AFF] text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70'
                }`}
              >
                ทั้งหมด
              </button>
              {categories.map((c) => (
                <button
                  key={c.category_id}
                  onClick={() => setSelectedCat(c.category_id)}
                  className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors font-medium ${
                    selectedCat === c.category_id
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70'
                  }`}
                >
                  {c.category_name.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredProducts.map((p) => {
              const isOut = p.stock_qty <= 0;
              const visual = getProductVisual(p.product_id, p.product_name);
              return (
                <button
                  key={p.product_id}
                  disabled={isOut}
                  onClick={() => addToCart(p)}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all relative group ${
                    isOut
                      ? 'opacity-50 border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 cursor-not-allowed'
                      : 'border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] hover:border-[#007AFF] shadow-xs hover:shadow-md active:scale-98'
                  }`}
                >
                  <div>
                    {/* Top Header: ID & Brand Badge */}
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="text-[10px] font-mono text-neutral-400 font-semibold">
                        {p.product_id}
                      </span>
                      <span
                        style={{ color: visual.badgeColor, backgroundColor: visual.badgeBg }}
                        className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md leading-none truncate max-w-[75px]"
                      >
                        {visual.brandName}
                      </span>
                    </div>

                    {/* Product Packaging Image / Illustration */}
                    <div className="w-full h-20 rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-100 dark:border-neutral-800/80 flex items-center justify-center p-2 mb-2 group-hover:scale-105 transition-transform overflow-hidden">
                      <div className="w-16 h-16 shrink-0 flex items-center justify-center">
                        {visual.icon}
                      </div>
                    </div>

                    {/* Product Name */}
                    <div className="font-semibold text-xs text-neutral-900 dark:text-white line-clamp-2 leading-tight">
                      {p.product_name}
                    </div>
                  </div>

                  {/* Footer: Price and Stock */}
                  <div className="mt-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between">
                    <div className="font-mono font-bold text-xs text-[#007AFF]">
                      ฿{Number(p.unit_price).toFixed(2)}
                    </div>
                    <div className={`text-[10px] font-mono ${p.stock_qty <= p.reorder_point ? 'text-amber-500 font-bold' : 'text-neutral-400'}`}>
                      {isOut ? 'หมด' : `คลัง ${p.stock_qty}`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Cart Drawer / POS Register (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs flex flex-col justify-between min-h-[580px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800 mb-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-[#007AFF]" />
                <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                  ตะกร้าสินค้า ({totalItemCount})
                </h3>
              </div>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-[11px] text-red-500 hover:underline"
                >
                  ล้างตะกร้า
                </button>
              )}
            </div>

            {/* Cashier selection */}
            <div className="mb-3">
              <label className="block text-[11px] text-neutral-500 mb-1 font-medium">
                พนักงานขาย (EMPLOYEE)
              </label>
              <select
                value={cashierId}
                onChange={(e) => setCashierId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-xs"
              >
                {employees.map((e) => (
                  <option key={e.employee_id} value={e.employee_id}>
                    {e.employee_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Cart item list */}
            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div
                    key={item.product.product_id}
                    className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs gap-2"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-neutral-800 p-0.5 shrink-0 flex items-center justify-center border border-neutral-200 dark:border-neutral-700">
                      {getProductVisual(item.product.product_id, item.product.product_name).icon}
                    </div>
                    <div className="min-w-0 flex-1 pr-1">
                      <div className="font-medium text-neutral-900 dark:text-white truncate">
                        {item.product.product_name}
                      </div>
                      <div className="text-[11px] text-neutral-500 font-mono">
                        ฿{item.product.unit_price.toFixed(2)} × {item.quantity} = ฿{(item.product.unit_price * item.quantity).toFixed(2)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => updateQuantity(item.product.product_id, -1)}
                        className="w-6 h-6 rounded-lg bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center hover:bg-neutral-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.product_id, 1)}
                        className="w-6 h-6 rounded-lg bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center hover:bg-neutral-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.product.product_id)}
                        className="p-1 text-neutral-400 hover:text-red-500 ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-neutral-400">
                  <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  เลือกสินค้าจากด้านซ้ายเพื่อเพิ่มลงตะกร้า
                </div>
              )}
            </div>
          </div>

          {/* Checkout controls */}
          <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
            {/* Payment method selector */}
            <div>
              <label className="block text-[11px] text-neutral-500 mb-1.5 font-medium">
                วิธีการชำระเงิน (CHECK constraint CASH / TRANSFER)
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CASH')}
                  className={`flex items-center justify-center gap-2 py-2 rounded-xl font-medium border transition-colors ${
                    paymentMethod === 'CASH'
                      ? 'border-[#007AFF] bg-blue-50/60 dark:bg-blue-950/40 text-[#007AFF]'
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>เงินสด</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('TRANSFER')}
                  className={`flex items-center justify-center gap-2 py-2 rounded-xl font-medium border transition-colors ${
                    paymentMethod === 'TRANSFER'
                      ? 'border-[#007AFF] bg-blue-50/60 dark:bg-blue-950/40 text-[#007AFF]'
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>โอนเงิน</span>
                </button>
              </div>
            </div>

            {/* Total display */}
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-xs text-neutral-500">ยอดชำระสุทธิ:</span>
              <span className="text-2xl font-bold font-mono text-neutral-900 dark:text-white">
                ฿{subtotal.toFixed(2)}
              </span>
            </div>

            <button
              disabled={cart.length === 0 || submittingCheckout}
              onClick={handleCheckout}
              className="w-full py-3 rounded-xl bg-[#007AFF] hover:bg-[#0071E3] disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              {submittingCheckout ? (
                <span>กำลังทำ Atomic Transaction...</span>
              ) : (
                <>
                  <Receipt className="w-4 h-4" />
                  <span>ชำระเงินและตัดสต็อก (Checkout)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Printable Receipt Modal */}
      {completedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setCompletedSale(null)} />
          <div className="relative w-full max-w-sm bg-[#FFFFFF] dark:bg-[#1C1C1E] rounded-2xl shadow-2xl p-6 z-10 border border-neutral-200 dark:border-neutral-800 text-xs">
            {/* Receipt Header */}
            <div className="text-center pb-4 border-b border-dashed border-neutral-300 dark:border-neutral-700">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center mx-auto mb-2 text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                บริษัท สแน็คช็อป จำกัด
              </h3>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                ใบเสร็จรับเงินอย่างย่อ / Tax Receipt
              </p>
              <div className="mt-2 font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                <div>เลขที่: <span className="font-bold text-[#007AFF]">{completedSale.sale_id}</span></div>
                <div>วันที่: {completedSale.sale_datetime}</div>
                <div>พนักงานขาย: {completedSale.employee_name}</div>
                <div>วิธีชำระ: {completedSale.payment_method === 'CASH' ? 'เงินสด' : 'โอนเงิน'}</div>
              </div>
            </div>

            {/* Line items snapshot */}
            <div className="py-3 border-b border-dashed border-neutral-300 dark:border-neutral-700 max-h-48 overflow-y-auto">
              <div className="space-y-1.5 font-mono text-[11px]">
                {completedSale.items?.map((item) => (
                  <div key={item.line_no} className="flex justify-between">
                    <span className="font-sans truncate pr-2">
                      {item.line_no}. {item.product_name}
                    </span>
                    <span className="shrink-0 font-medium">
                      {item.quantity} × ฿{item.sale_price.toFixed(2)} = ฿{(item.quantity * item.sale_price).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="pt-3 pb-4">
              <div className="flex justify-between text-sm font-bold text-neutral-900 dark:text-white font-mono">
                <span>ยอดเงินรวมทั้งสิ้น:</span>
                <span>฿{Number(completedSale.grandTotal).toFixed(2)}</span>
              </div>
              <p className="text-[10px] text-neutral-400 text-center mt-3 font-sans">
                * บันทึกราคาขายแบบ Snapshot และตัดสต็อกในฐานข้อมูลอย่างสมบูรณ์ *
              </p>
            </div>

            <button
              onClick={() => setCompletedSale(null)}
              className="w-full py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold"
            >
              ปิดใบเสร็จ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
