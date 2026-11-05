import React, { useState } from 'react';
import { AppShell, NavPage } from './components/layout/AppShell';
import { DashboardView } from './components/dashboard/DashboardView';
import { ProductsView } from './components/products/ProductsView';
import { SuppliersView } from './components/suppliers/SuppliersView';
import { CategoriesView } from './components/categories/CategoriesView';
import { PurchasesView } from './components/purchases/PurchasesView';
import { SalesPosView } from './components/sales/SalesPosView';
import { InventoryView } from './components/inventory/InventoryView';
import { ReportsView } from './components/reports/ReportsView';
import { DbmsLabView } from './components/dbms/DbmsLabView';
import { DatabaseStructureView } from './components/structure/DatabaseStructureView';
import { PresentationGuideView } from './components/presentation/PresentationGuideView';
import { DualPresentationView } from './components/presentation/DualPresentationView';
import { MssqlMigrationModal } from './components/mssql/MssqlMigrationModal';

export default function App() {
  const [currentPage, setCurrentPage] = useState<NavPage>('dashboard');
  const [mssqlModalOpen, setMssqlModalOpen] = useState(false);

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardView onNavigate={(p) => setCurrentPage(p)} />;
      case 'dual_presentation':
        return <DualPresentationView />;
      case 'products':
        return <ProductsView />;
      case 'suppliers':
        return <SuppliersView />;
      case 'categories':
        return <CategoriesView />;
      case 'purchases':
        return <PurchasesView />;
      case 'sales':
        return <SalesPosView />;
      case 'inventory':
        return <InventoryView />;
      case 'reports':
        return <ReportsView />;
      case 'dbms_lab':
        return <DbmsLabView />;
      case 'structure':
        return <DatabaseStructureView />;
      case 'presentation':
        return <PresentationGuideView />;
      default:
        return <DashboardView onNavigate={(p) => setCurrentPage(p)} />;
    }
  };

  return (
    <AppShell
      currentPage={currentPage}
      onNavigate={(page) => setCurrentPage(page)}
      onOpenMssqlModal={() => setMssqlModalOpen(true)}
    >
      {renderCurrentPage()}

      <MssqlMigrationModal
        isOpen={mssqlModalOpen}
        onClose={() => setMssqlModalOpen(false)}
      />
    </AppShell>
  );
}
