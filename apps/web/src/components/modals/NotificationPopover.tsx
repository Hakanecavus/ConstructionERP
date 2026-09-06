'use client';

import React from 'react';
import {
  Bell,
  AlertTriangle,
  Truck,
  Package,
  FileText,
  ShieldCheck,
  Building2,
  X,
  Check,
  Trash2,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export interface AppNotification {
  id: string;
  type: 'HSE' | 'EQUIPMENT' | 'MATERIAL' | 'SUBCONTRACTOR' | 'LICENSE' | 'SYSTEM' | 'DAILY_REPORT';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  targetTab?: string;
  reportId?: string;
  materialRequestId?: string;
}

interface NotificationPopoverProps {
  notifications: AppNotification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onNavigateTab?: (tabKey: string, notificationObj?: AppNotification) => void;
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
}

export const NotificationPopover: React.FC<NotificationPopoverProps> = ({
  notifications,
  isOpen,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onNavigateTab,
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
}) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIconForType = (type: AppNotification['type']) => {
    switch (type) {
      case 'HSE':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'EQUIPMENT':
        return <Truck className="w-4 h-4 text-sky-500" />;
      case 'MATERIAL':
        return <Package className="w-4 h-4 text-purple-500" />;
      case 'SUBCONTRACTOR':
        return <FileText className="w-4 h-4 text-emerald-500" />;
      case 'LICENSE':
        return <Building2 className="w-4 h-4 text-rose-500" />;
      case 'DAILY_REPORT':
        return <FileText className="w-4 h-4 text-emerald-400" />;
      default:
        return <Bell className="w-4 h-4 text-indigo-500" />;
    }
  };

  return (
    <div className="absolute right-0 top-12 w-80 sm:w-96 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className={`rounded-3xl border shadow-2xl overflow-hidden ${cardBg}`}>
        {/* HEADER */}
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#f06e5b]" />
            <h4 className={`font-black text-sm ${textTitle}`}>Bildirimler</h4>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#f06e5b] text-white text-[10px] font-extrabold">
                {unreadCount} Yeni
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllAsRead}
                className="text-[11px] font-bold text-sky-500 hover:text-sky-600 transition-colors"
              >
                Tümünü Okundu İşaretle
              </button>
            )}
            <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* NOTIFICATION LIST */}
        <div className="p-3 space-y-2 max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs font-semibold">
              Henüz bir bildirim bulunmuyor.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  if (!n.isRead) onMarkAsRead(n.id);
                  if (n.targetTab && onNavigateTab) {
                    onNavigateTab(n.targetTab, n);
                    onClose();
                  }
                }}
                className={`p-3 rounded-2xl transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  !n.isRead
                    ? isDarkMode
                      ? 'bg-sky-500/10 border border-sky-500/30'
                      : 'bg-sky-50 border border-sky-200'
                    : isDarkMode
                    ? 'hover:bg-slate-800/50'
                    : 'hover:bg-slate-100'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'}`}>
                    {getIconForType(n.type)}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`font-extrabold text-xs ${textTitle}`}>{n.title}</span>
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />}
                    </div>
                    <p className={`text-[11px] font-medium leading-relaxed ${textSub}`}>{n.message}</p>
                    <span className="text-[10px] font-mono text-slate-400 block pt-0.5">{n.timestamp}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteNotification(n.id);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                    title="Bildirimi Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
