import {
  Supplier, Category, Product, Employee, PurchaseOrder,
  Sale, SqlLog, DbHealth, DataDictionaryTable
} from '../types';
import { triggerGlobalSqlNotification } from '../context/SqlNotificationContext';

function notifySuccess(json: any, fallbackTitle: string, targetTable?: string, targetId?: string) {
  if (json && json.sqlLog) {
    triggerGlobalSqlNotification({
      title: json.sqlLog.actionTitle || fallbackTitle,
      message: json.message || fallbackTitle,
      type: 'success',
      log: json.sqlLog
    });
  } else {
    triggerGlobalSqlNotification({
      title: fallbackTitle,
      message: json.message || fallbackTitle,
      type: 'success',
      log: {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        operation: 'UPDATE',
        sql: `-- Database operation succeeded\nSELECT * FROM ${targetTable || 'DATABASE'};`,
        parameters: [],
        dialect: 'SQLite / D1',
        durationMs: 1.2,
        rowsAffected: 1,
        success: true,
        targetTable,
        targetId,
        actionTitle: fallbackTitle
      }
    });
  }
}

function notifyError(json: any, errorMsg: string, fallbackTitle: string, targetTable?: string, targetId?: string) {
  if (json && json.sqlLog) {
    triggerGlobalSqlNotification({
      title: json.sqlLog.actionTitle || fallbackTitle,
      message: errorMsg,
      type: 'error',
      log: json.sqlLog
    });
  }
}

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

  async createProduct(data: Partial<Product>): Promise<{ product: Product; message: string; sqlLog?: SqlLog }> {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'เพิ่มสินค้าล้มเหลว', `เพิ่มสินค้า ${data.product_id} ล้มเหลว`, 'PRODUCT', data.product_id);
      throw new Error(json.error || 'เพิ่มสินค้าล้มเหลว');
    }
    notifySuccess(json, `เพิ่มสินค้า ${data.product_name} สำเร็จ`, 'PRODUCT', data.product_id);
    return json;
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<{ product: Product; message: string; sqlLog?: SqlLog }> {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'แก้ไขสินค้าล้มเหลว', `แก้ไขสินค้า ${id} ล้มเหลว`, 'PRODUCT', id);
      throw new Error(json.error || 'แก้ไขสินค้าล้มเหลว');
    }
    notifySuccess(json, `แก้ไขสินค้า ${id} สำเร็จ`, 'PRODUCT', id);
    return json;
  },

  async deleteProduct(id: string): Promise<{ message: string; sqlLog?: SqlLog }> {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'ลบสินค้าล้มเหลว', `ลบสินค้า ${id} ไม่สำเร็จ`, 'PRODUCT', id);
      throw new Error(json.error || 'ลบสินค้าล้มเหลว');
    }
    notifySuccess(json, `ลบสินค้า ${id} สำเร็จ`, 'PRODUCT', id);
    return json;
  },

  // Suppliers
  async getSuppliers(): Promise<Supplier[]> {
    const res = await fetch('/api/suppliers');
    if (!res.ok) throw new Error('โหลดรายการผู้จัดจำหน่ายล้มเหลว');
    return res.json();
  },

  async createSupplier(data: Partial<Supplier>): Promise<{ supplier: Supplier; message: string; sqlLog?: SqlLog }> {
    const res = await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'เพิ่มผู้จัดจำหน่ายล้มเหลว', `เพิ่มผู้จัดจำหน่าย ${data.supplier_id} ล้มเหลว`, 'SUPPLIER', data.supplier_id);
      throw new Error(json.error || 'เพิ่มผู้จัดจำหน่ายล้มเหลว');
    }
    notifySuccess(json, `เพิ่มผู้จัดจำหน่าย '${data.supplier_name}' สำเร็จ`, 'SUPPLIER', data.supplier_id);
    return json;
  },

  async updateSupplier(id: string, data: Partial<Supplier>): Promise<{ supplier: Supplier; message: string; sqlLog?: SqlLog }> {
    const res = await fetch(`/api/suppliers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'แก้ไขผู้จัดจำหน่ายล้มเหลว', `แก้ไขผู้จัดจำหน่าย ${id} ล้มเหลว`, 'SUPPLIER', id);
      throw new Error(json.error || 'แก้ไขผู้จัดจำหน่ายล้มเหลว');
    }
    notifySuccess(json, `แก้ไขผู้จัดจำหน่าย ${id} สำเร็จ`, 'SUPPLIER', id);
    return json;
  },

  async deleteSupplier(id: string): Promise<{ message: string; sqlLog?: SqlLog }> {
    const res = await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'ลบผู้จัดจำหน่ายล้มเหลว', `ลบผู้จัดจำหน่าย ${id} ไม่สำเร็จ`, 'SUPPLIER', id);
      throw new Error(json.error || 'ลบผู้จัดจำหน่ายล้มเหลว');
    }
    notifySuccess(json, `ลบผู้จัดจำหน่าย ${id} สำเร็จ`, 'SUPPLIER', id);
    return json;
  },

  // Categories
  async getCategories(): Promise<Category[]> {
    const res = await fetch('/api/categories');
    if (!res.ok) throw new Error('โหลดรายการหมวดหมู่ล้มเหลว');
    return res.json();
  },

  async createCategory(data: Partial<Category>): Promise<{ category: Category; message: string; sqlLog?: SqlLog }> {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'เพิ่มหมวดหมู่ล้มเหลว', `เพิ่มหมวดหมู่ ${data.category_id} ล้มเหลว`, 'CATEGORY', data.category_id);
      throw new Error(json.error || 'เพิ่มหมวดหมู่ล้มเหลว');
    }
    notifySuccess(json, `เพิ่มหมวดหมู่ '${data.category_name}' สำเร็จ`, 'CATEGORY', data.category_id);
    return json;
  },

  async deleteCategory(id: string): Promise<{ message: string; sqlLog?: SqlLog }> {
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'ลบหมวดหมู่ล้มเหลว', `ลบหมวดหมู่ ${id} ไม่สำเร็จ`, 'CATEGORY', id);
      throw new Error(json.error || 'ลบหมวดหมู่ล้มเหลว');
    }
    notifySuccess(json, `ลบหมวดหมู่ ${id} สำเร็จ`, 'CATEGORY', id);
    return json;
  },

  // Employees
  async getEmployees(): Promise<Employee[]> {
    const res = await fetch('/api/employees');
    if (!res.ok) throw new Error('โหลดรายชื่อพนักงานล้มเหลว');
    return res.json();
  },

  async createEmployee(data: Partial<Employee>): Promise<{ employee: Employee; message: string; sqlLog?: SqlLog }> {
    const res = await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'เพิ่มพนักงานล้มเหลว', `เพิ่มพนักงาน ${data.employee_id} ล้มเหลว`, 'EMPLOYEE', data.employee_id);
      throw new Error(json.error || 'เพิ่มพนักงานล้มเหลว');
    }
    notifySuccess(json, `เพิ่มพนักงาน '${data.employee_name}' สำเร็จ`, 'EMPLOYEE', data.employee_id);
    return json;
  },

  async updateEmployee(id: string, data: Partial<Employee>): Promise<{ employee: Employee; message: string; sqlLog?: SqlLog }> {
    const res = await fetch(`/api/employees/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'แก้ไขข้อมูลพนักงานล้มเหลว', `แก้ไขพนักงาน ${id} ล้มเหลว`, 'EMPLOYEE', id);
      throw new Error(json.error || 'แก้ไขข้อมูลพนักงานล้มเหลว');
    }
    notifySuccess(json, `แก้ไขข้อมูลพนักงาน ${id} สำเร็จ`, 'EMPLOYEE', id);
    return json;
  },

  async deleteEmployee(id: string): Promise<{ message: string; sqlLog?: SqlLog }> {
    const res = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'ลบพนักงานล้มเหลว', `ลบพนักงาน ${id} ไม่สำเร็จ`, 'EMPLOYEE', id);
      throw new Error(json.error || 'ลบพนักงานล้มเหลว');
    }
    notifySuccess(json, `ลบพนักงาน ${id} สำเร็จ`, 'EMPLOYEE', id);
    return json;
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

  async createPurchase(data: { supplier_id: string; employee_id: string; items: any[] }): Promise<{ purchase_id: string; message: string; sqlLog?: SqlLog }> {
    const res = await fetch('/api/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'สร้างใบสั่งซื้อล้มเหลว', 'สร้างใบสั่งซื้อล้มเหลว', 'PURCHASE_ORDER');
      throw new Error(json.error || 'สร้างใบสั่งซื้อล้มเหลว');
    }
    notifySuccess(json, `สร้างใบสั่งซื้อ ${json.purchase_id} สำเร็จ`, 'PURCHASE_ORDER', json.purchase_id);
    return json;
  },

  async receivePurchase(id: string, data: { supplier_note_no: string; employee_id?: string }): Promise<any> {
    const res = await fetch(`/api/purchases/${id}/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) {
      notifyError(json, json.error || 'รับสินค้าเข้าคลังล้มเหลว', `รับสินค้าเข้าคลัง (${id}) ล้มเหลว`, 'DELIVERY_NOTE');
      throw new Error(json.error || 'รับสินค้าเข้าคลังล้มเหลว');
    }
    notifySuccess(json, `รับสินค้าเข้าคลัง (${json.delivery_id}) สำเร็จ`, 'DELIVERY_NOTE', json.delivery_id);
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
    if (!res.ok) {
      notifyError(json, json.error || 'ทำรายการขายล้มเหลว', 'ทำรายการขายล้มเหลว (Rollback)', 'RECEIPT');
      throw new Error(json.error || 'ทำรายการขายล้มเหลว');
    }
    notifySuccess(json, `ทำรายการขายสำเร็จ เลขที่ใบเสร็จ ${json.sale_id}`, 'RECEIPT', json.sale_id);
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
    if (!res.ok) {
      if (json.log) {
        notifyError({ sqlLog: json.log }, json.error || json.log.errorMessage, `DBMS Operation Failed: ${operation}`);
      }
      throw new Error(json.error || json.log?.errorMessage || 'การทำงานกับฐานข้อมูลล้มเหลว');
    }
    if (json.log) {
      notifySuccess({ sqlLog: json.log, message: json.message }, `DBMS ${operation} สำเร็จ`, json.log.targetTable);
    }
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
    const json = await res.json();
    notifySuccess(json, 'รีเซ็ตข้อมูลตัวอย่างฐานข้อมูลสำเร็จ', 'PRODUCT');
    return json;
  }
};
