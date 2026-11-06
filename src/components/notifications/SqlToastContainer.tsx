import React from 'react';
import { CheckCircle2, AlertCircle, Info, Database, Eye, X } from 'lucide-react';
import { useSqlNotification } from '../../context/SqlNotificationContext';

export const SqlToastContainer: React.FC = () => {
  const { notifications, removeNotification, openDetail } = useSqlNotification();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm sm:max-w-md w-full pointer-events-none px-3 sm:px-0">
      {notifications.map((notif) => {
        const isSuccess = notif.type === 'success';
        const isError = notif.type === 'error';

        const opBadgeColor = 
          notif.log.operation === 'INSERT' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800' :
          notif.log.operation === 'UPDATE' ? 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800' :
          notif.log.operation === 'DELETE' ? 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800' :
          'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800';

        return (
          <div
            key={notif.id}
            className="pointer-events-auto overflow-hidden relative rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-3"
          >
            {/* Top row */}
            <div className="p-3 sm:p-3.5 flex items-start gap-3">
              {/* Icon */}
              <div className="shrink-0 mt-0.5">
                {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
                {isError && <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
                {!isSuccess && !isError && <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border font-semibold tracking-wider ${opBadgeColor}`}>
                    {notif.log.operation}
                  </span>
                  {notif.log.targetTable && (
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-medium">
                      {notif.log.targetTable}
                    </span>
                  )}
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-auto tabular-nums font-mono">
                    {notif.timestamp}
                  </span>
                </div>

                <p className="text-xs font-semibold text-slate-900 dark:text-white mt-1 leading-snug line-clamp-2">
                  {notif.message || notif.title}
                </p>

                {/* Query preview & execution metrics */}
                <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1 font-mono tabular-nums">
                    <Database className="w-3 h-3 text-slate-400" />
                    {notif.log.durationMs}ms
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {notif.log.rowsAffected} {notif.log.rowsAffected === 1 ? 'row' : 'rows'}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="shrink-0 flex items-center gap-1">
                <button
                  onClick={() => openDetail(notif.log)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                  title="ดูรายละเอียด SQL และตารางหลังเปลี่ยนแปลง"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>ดู Detail</span>
                </button>
                <button
                  onClick={() => removeNotification(notif.id)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="ปิดการแจ้งเตือน"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Bottom Progress bar indicator */}
            <div className="h-0.5 w-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full ${isError ? 'bg-rose-500' : 'bg-emerald-500'} animate-pulse`}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
