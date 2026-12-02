import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { SqlLog, SqlNotification } from '../types';
import { apiClient } from '../services/apiClient';

interface TableSnapshotState {
  tableName: string;
  rows: any[];
  columns: string[];
  totalCount: number;
  targetId?: string;
  loading: boolean;
  error?: string | null;
}

interface SqlNotificationContextType {
  notifications: SqlNotification[];
  addNotification: (notification: Omit<SqlNotification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  activeModalLog: SqlLog | null;
  tableSnapshot: TableSnapshotState | null;
  openDetail: (log: SqlLog) => void;
  closeDetail: () => void;
}

const SqlNotificationContext = createContext<SqlNotificationContextType | undefined>(undefined);

// Global listener for automatic capture from apiClient
type ListenerType = (notification: Omit<SqlNotification, 'id' | 'timestamp'>) => void;
let globalListener: ListenerType | null = null;

export function registerSqlNotificationListener(fn: ListenerType) {
  globalListener = fn;
}

export function triggerGlobalSqlNotification(notification: Omit<SqlNotification, 'id' | 'timestamp'>) {
  if (globalListener) {
    globalListener(notification);
  }
}

export const SqlNotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<SqlNotification[]>([]);
  const [activeModalLog, setActiveModalLog] = useState<SqlLog | null>(null);
  const [tableSnapshot, setTableSnapshot] = useState<TableSnapshotState | null>(null);
  const snapshotRequest = useRef(0);

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const addNotification = (item: Omit<SqlNotification, 'id' | 'timestamp'>) => {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    const newNotif: SqlNotification = {
      id,
      timestamp: new Date().toLocaleTimeString('th-TH'),
      ...item
    };

    setNotifications(prev => [newNotif, ...prev.slice(0, 4)]); // Keep at most 5 toasts

    // Auto dismiss after 6.5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 6500);
  };

  useEffect(() => {
    registerSqlNotificationListener(addNotification);
    return () => {
      registerSqlNotificationListener(() => {});
    };
  }, []);

  const openDetail = async (log: SqlLog) => {
    const request = ++snapshotRequest.current;
    setActiveModalLog(log);

    // If targetTable is specified or can be inferred, load real-time snapshot
    const table = log.targetTable || inferTableFromSql(log.sql);
    if (table) {
      setTableSnapshot({
        tableName: table,
        rows: [],
        columns: [],
        totalCount: 0,
        targetId: log.targetId,
        loading: true,
        error: null
      });

      try {
        const data = await apiClient.getTableRows(table, 50, 0);
        if (request !== snapshotRequest.current) return;
        const rows = data.rows || [];
        const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
        setTableSnapshot({
          tableName: table,
          rows,
          columns,
          totalCount: data.totalCount || rows.length,
          targetId: log.targetId,
          loading: false,
          error: null
        });
      } catch (err: any) {
        if (request !== snapshotRequest.current) return;
        setTableSnapshot({
          tableName: table,
          rows: [],
          columns: [],
          totalCount: 0,
          targetId: log.targetId,
          loading: false,
          error: err.message || 'ไม่สามารถโหลดข้อมูลตารางสดได้'
        });
      }
    } else {
      setTableSnapshot(null);
    }
  };

  const closeDetail = () => {
    snapshotRequest.current++;
    setActiveModalLog(null);
    setTableSnapshot(null);
  };

  return (
    <SqlNotificationContext.Provider
      value={{
        notifications,
        addNotification,
        removeNotification,
        activeModalLog,
        tableSnapshot,
        openDetail,
        closeDetail
      }}
    >
      {children}
    </SqlNotificationContext.Provider>
  );
};

export const useSqlNotification = () => {
  const context = useContext(SqlNotificationContext);
  if (!context) {
    throw new Error('useSqlNotification must be used within a SqlNotificationProvider');
  }
  return context;
};

// Helper to infer table name from SQL query if not explicitly tagged
function inferTableFromSql(sql: string): string | null {
  if (!sql) return null;
  const upper = sql.toUpperCase();
  const tables = [
    'SUPPLIER', 'CATEGORY', 'PRODUCT', 'EMPLOYEE',
    'PURCHASE_ORDER', 'PURCHASING', 'DELIVERY_NOTE',
    'SHIPPING', 'RECEIPT', 'SALES'
  ];
  for (const t of tables) {
    if (upper.includes(`INTO ${t}`) || upper.includes(`FROM ${t}`) || upper.includes(`UPDATE ${t}`) || upper.includes(`TABLE ${t}`)) {
      return t;
    }
  }
  return null;
}
