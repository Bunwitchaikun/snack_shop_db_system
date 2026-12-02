import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Package, Truck, FolderTree, ShoppingCart,
  Store, Layers, BarChart3, Database, Network, FileText,
  Sun, Moon, Menu, X, RefreshCw, CheckCircle2, AlertCircle,
  HardDrive, Columns2, Users
} from 'lucide-react';
import { DbHealth } from '../../types';
import { apiClient } from '../../services/apiClient';

export type NavPage =
  | 'dashboard'
  | 'dual_presentation'
  | 'products'
  | 'suppliers'
  | 'categories'
  | 'employees'
  | 'purchases'
  | 'sales'
  | 'inventory'
  | 'reports'
  | 'dbms_lab'
  | 'structure'
  | 'presentation';

interface AppShellProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  children: React.ReactNode;
  onOpenMssqlModal: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentPage,
  onNavigate,
  children,
  onOpenMssqlModal
}) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return document.documentElement.classList.contains('dark') ||
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dbHealth, setDbHealth] = useState<DbHealth | null>(null);
  const [isCheckingDb, setIsCheckingDb] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Periodic Bangkok time clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        new Intl.DateTimeFormat('th-TH', {
          timeZone: 'Asia/Bangkok',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        }).format(now)
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Check DB Health on mount
  const checkHealth = async () => {
    setIsCheckingDb(true);
    try {
      const health = await apiClient.getHealth();
      setDbHealth(health);
    } catch {
      setDbHealth(null);
    } finally {
      setIsCheckingDb(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'แดชบอร์ด', sub: 'Dashboard', icon: LayoutDashboard },
    { id: 'dual_presentation', label: 'สาธิต 2 จอ (Live Demo)', sub: 'POS & SQL Server Inspector', icon: Columns2, isHighlight: true },
    { id: 'products', label: 'จัดการสินค้า', sub: 'Products CRUD', icon: Package },
    { id: 'suppliers', label: 'ผู้จัดจำหน่าย', sub: 'Suppliers', icon: Truck },
    { id: 'categories', label: 'หมวดหมู่สินค้า', sub: 'Categories', icon: FolderTree },
    { id: 'employees', label: 'จัดการพนักงาน', sub: 'Employees CRUD', icon: Users },
    { id: 'purchases', label: 'สั่งซื้อและรับสินค้า', sub: 'Purchase & Receive', icon: ShoppingCart },
    { id: 'sales', label: 'ขายหน้าร้าน (POS)', sub: 'Retail Checkout', icon: Store },
    { id: 'inventory', label: 'คลังสินค้า', sub: 'Live Inventory', icon: Layers },
    { id: 'reports', label: 'รายงานวิเคราะห์', sub: 'SQL Reports', icon: BarChart3 },
    { id: 'dbms_lab', label: 'ศูนย์ทดลอง DBMS Lab', sub: '5 Operations & SQL', icon: Database, isHighlight: true },
    { id: 'structure', label: 'โครงสร้างฐานข้อมูล', sub: 'Chen ER & Dictionary', icon: Network },
    { id: 'presentation', label: 'คู่มือนำเสนอ CS430', sub: 'Rubric & Source Code', icon: FileText }
  ];

  const currentNav = navItems.find(item => item.id === currentPage);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F5F5F7] dark:bg-[#111113] text-[#1D1D1F] dark:text-[#F5F5F7]">
      {/* Desktop macOS-like Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] select-none shrink-0 z-20">
        {/* Brand header */}
        <div className="p-4 border-b border-neutral-200/60 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#007AFF] to-[#0A84FF] flex items-center justify-center text-white shadow-xs">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-semibold text-sm tracking-tight leading-tight text-neutral-900 dark:text-white">
                Snack Shop
              </h1>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                CS430 DBMS · สแน็คช็อป
              </p>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id as NavPage)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all text-xs font-medium ${
                  isActive
                    ? 'bg-[#007AFF] text-white shadow-xs'
                    : item.isHighlight
                    ? 'text-[#007AFF] dark:text-[#0A84FF] hover:bg-blue-50/60 dark:hover:bg-blue-950/30'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100/80 dark:hover:bg-neutral-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.isHighlight ? 'text-[#007AFF] dark:text-[#0A84FF]' : 'text-neutral-500'}`} />
                <div className="flex-1 truncate">
                  <div className="leading-tight">{item.label}</div>
                  <div className={`text-[10px] ${isActive ? 'text-blue-100' : 'text-neutral-400 dark:text-neutral-500'}`}>
                    {item.sub}
                  </div>
                </div>
                {item.isHighlight && !isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Database Status Panel in Sidebar */}
        <div className="p-3 m-3 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-[#F5F5F7] dark:bg-neutral-900/60 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
              สถานะฐานข้อมูลจริง
            </span>
            <button
              onClick={checkHealth}
              disabled={isCheckingDb}
              aria-label="ตรวจสอบสถานะฐานข้อมูล"
              className="p-1 rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 transition-colors"
              title="ตรวจสอบการเชื่อมต่อ"
            >
              <RefreshCw className={`w-3 h-3 ${isCheckingDb ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-2 mb-2">
            {dbHealth?.connected ? (
              <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#FF9500] shrink-0" />
            )}
            <div className="truncate">
              <div className="font-medium text-[11px] text-neutral-800 dark:text-neutral-200 truncate">
                {dbHealth?.engine || 'Microsoft SQL Server'}
              </div>
              <div className="text-[10px] text-neutral-500 dark:text-neutral-400">
                {dbHealth?.connected ? 'เชื่อมต่อสำเร็จ (Live)' : 'กำลังตรวจสอบ...'}
              </div>
            </div>
          </div>

          <button
            onClick={onOpenMssqlModal}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-neutral-200/70 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 text-[11px] text-neutral-700 dark:text-neutral-300 font-medium transition-colors"
          >
            <HardDrive className="w-3 h-3" />
            <span>MSSQL Connection</span>
          </button>
        </div>
      </aside>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-14 border-b border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF]/80 dark:bg-[#1C1C1E]/80 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
              aria-label="เปิดเมนู"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs font-medium">
              <span className="text-neutral-400">Snack Shop</span>
              <span className="text-neutral-300 dark:text-neutral-700">/</span>
              <span className="text-neutral-900 dark:text-white font-semibold">
                {currentNav?.label}
              </span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            {/* Bangkok Clock */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[11px] font-mono text-neutral-600 dark:text-neutral-300">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34C759]" />
              <span>BKK {currentTime || '...'}</span>
            </div>

            {/* DB Health Indicator */}
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[11px]">
              <span className="text-neutral-500">DB:</span>
              <span className="font-medium text-neutral-800 dark:text-neutral-200">
                {dbHealth?.connected ? 'SQL Server (Live)' : 'Checking...'}
              </span>
            </div>

            {/* Dark / Light Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-colors"
              aria-label="สลับธีม สว่าง/มืด"
              title="สลับโหมด Light / Dark"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-[1440px] mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[80%] h-full bg-[#FFFFFF] dark:bg-[#1C1C1E] p-4 flex flex-col shadow-xl z-10">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-[#007AFF]" />
                <span className="font-semibold text-sm">Snack Shop DBMS</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500"
                aria-label="ปิดเมนู"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id as NavPage);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-medium ${
                      isActive
                        ? 'bg-[#007AFF] text-white'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <div>
                      <div>{item.label}</div>
                      <div className={`text-[10px] ${isActive ? 'text-blue-100' : 'text-neutral-400'}`}>
                        {item.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenMssqlModal();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs font-medium"
              >
                <HardDrive className="w-4 h-4" />
                <span>MSSQL Migration Guide</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
