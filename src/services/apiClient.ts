import {
  Supplier, Category, Product, Employee, PurchaseOrder,
  Sale, SqlLog, DbHealth, DataDictionaryTable
} from '../types';

export const apiClient = {
  // Health
  async getHealth(): Promise<DbHealth> {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('ไม่สามารถเชื่อมต่อฐานข้อมูลได้');
    return res.json();
  },

  // KPI
  async getKPI(): Promise<any> {
    const res = await fetch('/api/kpi');
    if (!res.ok) throw new Error('โหลดข้อมูลสรุปแดชบอร์ดล้มเหลว');
    return res.json();
  },

  // Products
  async getProducts(params?: { category_id?: string; supplier_id?: string; search?: string; low_stock?: boolean }): Promise<Product[]> {
    const searchParams = new URLSearchParams();
    if (params?.category_id) searchParams.set('category_id', params.category_id);
    if (params?.supplier_id) searchParams.set('supplier_id', params.supplier_id);
    if (params?.search) searchParams.set('search', params.search);
    if (params?.low_stock) searchParams.set('low_stock', 'true');

    const res = await fetch(`/api/products?${searchParams.toString()}`);
    if (!res.ok) throw new Error('โหลดรายการสินค้าล้มเหลว');
    return res.json();
  },

  async createProduct(data: Partial<Product>): Promise<{ product: Product; message: string }> {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'เพิ่มสินค้าล้มเหลว');
    return json;
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<{ product: Product; message: string }> {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'แก้ไขสินค้าล้มเหลว');
    return json;
  },

  async deleteProduct(id: string): Promise<{ message: string }> {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'ลบสินค้าล้มเหลว');
    return json;
  },

  // Suppliers
  async getSuppliers(): Promise<Supplier[]> {
    const res = await fetch('/api/suppliers');
    if (!res.ok) throw new Error('โหลดรายการผู้จัดจำหน่ายล้มเหลว');
    return res.json();
  },

  async createSupplier(data: Partial<Supplier>): Promise<{ supplier: Supplier; message: string }> {
    const res = await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'เพิ่มผู้จัดจำหน่ายล้มเหลว');
    return json;
  },

  async deleteSupplier(id: string): Promise<{ message: string }> {
    const res = await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'ลบผู้จัดจำหน่ายล้มเหลว');
    return json;
  },

  // Categories
  async getCategories(): Promise<Category[]> {
    const res = await fetch('/api/categories');
    if (!res.ok) throw new Error('โหลดรายการหมวดหมู่ล้มเหลว');
    return res.json();
  },

  async createCategory(data: Partial<Category>): Promise<{ category: Category; message: string }> {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'เพิ่มหมวดหมู่ล้มเหลว');
    return json;
  },

  async deleteCategory(id: string): Promise<{ message: string }> {
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'ลบหมวดหมู่ล้มเหลว');
    return json;
  },

  // Employees
  async getEmployees(): Promise<Employee[]> {
    const res = await fetch('/api/employees');
    if (!res.ok) throw new Error('โหลดรายชื่อพนักงานล้มเหลว');
    return res.json();
  },

  // Purchases
  async getPurchases(): Promise<PurchaseOrder[]> {
    const res = await fetch('/api/purchases');
    if (!res.ok) throw new Error('โหลดรายการใบสั่งซื้อล้มเหลว');
    return res.json();
  },

  async getPurchase(id: string): Promise<PurchaseOrder> {
    const res = await fetch(`/api/purchases/${id}`);
    if (!res.ok) throw new Error('โหลดรายละเอียดใบสั่งซื้อล้มเหลว');
    return res.json();
  },

  async createPurchase(data: { supplier_id: string; employee_id: string; items: any[] }): Promise<{ purchase_id: string; message: string }> {
    const res = await fetch('/api/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'สร้างใบสั่งซื้อล้มเหลว');
    return json;
  },

  async receivePurchase(id: string, data: { supplier_note_no: string; employee_id?: string }): Promise<any> {
    const res = await fetch(`/api/purchases/${id}/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'รับสินค้าเข้าคลังล้มเหลว');
    return json;
  },

  // Sales
  async getSales(): Promise<Sale[]> {
    const res = await fetch('/api/sales');
    if (!res.ok) throw new Error('โหลดรายการขายล้มเหลว');
    return res.json();
  },

  async getSale(id: string): Promise<Sale> {
    const res = await fetch(`/api/sales/${id}`);
    if (!res.ok) throw new Error('โหลดรายละเอียดใบเสร็จล้มเหลว');
    return res.json();
  },

  async createSale(data: { items: any[]; payment_method: 'CASH' | 'TRANSFER'; employee_id: string }): Promise<any> {
    const res = await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'ทำรายการขายล้มเหลว');
    return json;
  },

  // Inventory
  async getInventory(): Promise<any[]> {
    const res = await fetch('/api/inventory');
    if (!res.ok) throw new Error('โหลดข้อมูลคลังสินค้าล้มเหลว');
    return res.json();
  },

  // Reports
  async getSalesReport(): Promise<{ productSales: any[]; dailySales: any[] }> {
    const res = await fetch('/api/reports/sales');
    if (!res.ok) throw new Error('โหลดรายงานยอดขายล้มเหลว');
    return res.json();
  },

  async getPurchasesReport(): Promise<any[]> {
    const res = await fetch('/api/reports/purchases');
    if (!res.ok) throw new Error('โหลดรายงานการสั่งซื้อล้มเหลว');
    return res.json();
  },

  // DBMS Lab
  async getSqlLogs(): Promise<SqlLog[]> {
    const res = await fetch('/api/dbms/logs');
    if (!res.ok) throw new Error('โหลดประวัติ SQL ล้มเหลว');
    return res.json();
  },

  async getDataDictionary(): Promise<DataDictionaryTable[]> {
    const res = await fetch('/api/dbms/dictionary');
    if (!res.ok) throw new Error('โหลดพจนานุกรมข้อมูลล้มเหลว');
    return res.json();
  },

  async getTableRows(table: string, limit = 50, offset = 0): Promise<any> {
    const res = await fetch(`/api/dbms/table/${table}?limit=${limit}&offset=${offset}`);
    if (!res.ok) throw new Error(`โหลดตาราง ${table} ล้มเหลว`);
    return res.json();
  },

  async runDbmsOperation(operation: string, payload?: any): Promise<any> {
    const res = await fetch('/api/dbms/operation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operation, payload })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || json.log?.errorMessage || 'การทำงานกับฐานข้อมูลล้มเหลว');
    return json;
  },

  async runInstructorTest(testNumber: number): Promise<{ pass: boolean; message?: string; error?: string; [key: string]: any }> {
    const res = await fetch('/api/dbms/instructor-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testNumber })
    });
    return res.json();
  },

  async resetDemoData(): Promise<any> {
    const res = await fetch('/api/dbms/reset-demo', { method: 'POST' });
    return res.json();
  }
};
