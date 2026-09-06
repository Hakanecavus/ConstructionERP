'use client';

import React, { useState } from 'react';
import { Plus, Bell, Sun, Moon, LogOut } from 'lucide-react';
import { NotificationPopover, AppNotification } from '../modals/NotificationPopover';
import { CustomRole, INITIAL_CUSTOM_ROLES } from '../../types/rbac';

interface HeaderProps {
  activeTab: string;
  isDarkMode: boolean;
  selectedProjectId: string;
  activeSelectedProjectName?: string;
  activeSelectedProject?: any;
  currentUser?: any;
  headerBg?: string;
  textTitle?: string;
  textSub?: string;
  cardBg?: string;
  inputBg?: string;
  onOpenModal?: (modalType: string) => void;
  onOpenMobileSidebar?: () => void;
  notifications?: AppNotification[];
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onDeleteNotification?: (id: string) => void;
  onNavigateTab?: (tabKey: string, notificationObj?: AppNotification) => void;
  currentUserRole?: string;
  setCurrentUserRole?: (role: string) => void;
  customRoles?: CustomRole[];
  toggleDarkMode?: () => void;
  handleLogout?: () => void;
  isPhase1FieldTestMode?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  isDarkMode,
  selectedProjectId,
  activeSelectedProjectName,
  activeSelectedProject,
  currentUser,
  headerBg,
  textTitle,
  textSub,
  cardBg,
  inputBg,
  onOpenModal = () => {},
  onOpenMobileSidebar = () => {},
  notifications = [],
  onMarkAsRead = () => {},
  onMarkAllAsRead = () => {},
  onDeleteNotification = () => {},
  onNavigateTab = () => {},
  currentUserRole = 'IT_ADMIN',
  setCurrentUserRole,
  customRoles = [],
  toggleDarkMode,
  handleLogout,
  isPhase1FieldTestMode = true,
}) => {
  const effectiveHeaderBg = headerBg || (isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200 shadow-sm');
  const effectiveTextTitle = textTitle || (isDarkMode ? 'text-slate-100' : 'text-slate-900 font-extrabold');
  const effectiveTextSub = textSub || (isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold');
  const effectiveCardBg = cardBg || (isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm');
  const effectiveInputBg = inputBg || (isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-100 border-slate-300 text-slate-900');

  const [showNotifications, setShowNotifications] = useState(false);
  const [localUser, setLocalUser] = useState<any>(null);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('user');
        if (saved) setLocalUser(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Genel Yönetim Dashboard';
      case 'quantities':
        return 'Saha Metraj Girişi & İmalat Takibi';
      case 'subcontractors':
        return 'Taşeron & Sözleşmeli Hakediş Yönetimi';
      case 'hse':
        return 'İSG & Saha Denetimi';
      case 'equipment':
        return 'Makine & Kiralık Ekipman Parkı';
      case 'gantt':
        return 'Gantt Şeması & CPM İş Programı';
      case 'documents':
        return 'Proje Pafta & Doküman Yönetimi (EDMS)';
      case 'procurement':
        return 'Satınalma & Tedarikçi Teklif Karşılaştırma Matrisi (RFQ)';
      case 'quality':
        return 'Kalite Kontrol (QA/QC) & Punch List Kusur Takibi';
      case 'backoffice':
        return 'SaaS Platform Backoffice Paneli';
      case 'tasks':
        return 'Saha Görev & İş Planlama';
      case 'concrete':
        return 'Beton Fişleri & Döküm Takibi';
      case 'daily':
        return 'Şantiye Günlük Raporları';
      case 'personnel':
        return 'Saha Personel & Puantaj Takvimi';
      case 'materials':
        return 'Stok & Malzeme Talepleri';
      case 'projects':
        return 'Şantiyeler & Proje Detayları';
      case 'settings':
        return 'Sistem & Yetki Ayarları';
      default:
        return 'ConstructERP Panel';
    }
  };

  return (
    <header className={`h-16 border-b px-8 flex items-center justify-between backdrop-blur-md shrink-0 w-full z-20 ${effectiveHeaderBg}`}>
      <div className="flex items-center gap-3 min-w-0">
        <h2 className={`text-xl font-extrabold flex items-center gap-2 truncate ${effectiveTextTitle}`}>
          {getTabTitle()}
        </h2>
        <span
          className={`text-xs px-3 py-1 rounded-full font-bold border shrink-0 whitespace-nowrap hidden sm:inline-flex ${
            isDarkMode
              ? 'bg-slate-800 text-[#f06e5b] border-slate-700'
              : 'bg-rose-50 text-[#f06e5b] border-rose-200'
          }`}
        >
          {selectedProjectId === 'ALL'
            ? '🌐 Tüm Şantiyeler'
            : `🏗️ ${activeSelectedProjectName || 'Şantiye'}`}
        </span>
      </div>

      <div className="flex items-center gap-3 shrink-0 relative">
        {/* NOTIFICATION BELL BUTTON */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2.5 rounded-xl border transition-all relative ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
            }`}
            title="Canlı Bildirim Merkezi"
          >
            <Bell className="w-4 h-4 text-indigo-500" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white font-extrabold text-[10px] flex items-center justify-center border-2 border-slate-900 shadow-sm animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <NotificationPopover
            notifications={notifications}
            isOpen={showNotifications}
            onClose={() => setShowNotifications(false)}
            onMarkAsRead={onMarkAsRead}
            onMarkAllAsRead={onMarkAllAsRead}
            onDeleteNotification={onDeleteNotification}
            onNavigateTab={onNavigateTab}
            isDarkMode={isDarkMode}
            cardBg={effectiveCardBg}
            textTitle={effectiveTextTitle}
            textSub={effectiveTextSub}
          />
        </div>

        {/* ROLE SELECTOR DROPDOWN (Allows role simulation and testing with custom roles) */}
        {setCurrentUserRole ? (
          <div className="hidden md:block">
            {(() => {
              const roleList = (customRoles && customRoles.length > 0) ? customRoles : INITIAL_CUSTOM_ROLES;
              const activeRoleObj = roleList.find(
                (r) => r.id === currentUserRole || r.name === currentUserRole || (currentUserRole === 'IT_ADMIN' && (r.id === 'SYSTEM_ADMIN' || r.name.includes('IT Admin')))
              );
              const activeValue = activeRoleObj ? activeRoleObj.id : currentUserRole;

              return (
                <select
                  value={activeValue}
                  onChange={(e) => {
                    const selected = roleList.find((r) => r.id === e.target.value);
                    setCurrentUserRole(selected ? selected.id : e.target.value);
                  }}
                  className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-750' : 'bg-slate-100 border-slate-300 text-slate-900 hover:bg-slate-200'
                  }`}
                  title="Sistem Rolü Seç / Değiştir (RBAC Simülasyonu)"
                >
                  {roleList.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.icon || '👤'} {role.name}
                    </option>
                  ))}
                </select>
              );
            })()}
          </div>
        ) : (
          <div className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${
            isDarkMode ? 'bg-slate-800/80 border-slate-700 text-indigo-400' : 'bg-indigo-50 border-indigo-200 text-indigo-700'
          }`}>
            {(() => {
              const roleList = (customRoles && customRoles.length > 0) ? customRoles : INITIAL_CUSTOM_ROLES;
              const matchedRole = roleList.find(
                (r) => r.id === currentUserRole || r.name === currentUserRole || (currentUserRole === 'IT_ADMIN' && (r.id === 'SYSTEM_ADMIN' || r.name.includes('IT Admin')))
              );
              return (
                <>
                  <span>{matchedRole?.icon || '👤'}</span>
                  <span>{matchedRole?.name || currentUserRole}</span>
                </>
              );
            })()}
          </div>
        )}

        {/* DARK MODE TOGGLE */}
        {toggleDarkMode && (
          <button
            onClick={toggleDarkMode}
            className={`p-2.5 rounded-xl border transition-all ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
            }`}
            title={isDarkMode ? 'Açık Temaya Geç' : 'Koyu Temaya Geç'}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        )}

        {/* USER AVATAR & PROFILE / LOGOUT */}
        {(() => {
          const activeUser = currentUser || localUser;
          let userName = activeUser?.fullName;
          let tenantName = activeUser?.tenantName;

          if (!userName) {
            return (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <button
                  onClick={() => { if (typeof window !== 'undefined') window.location.href = '/login'; }}
                  className="px-3.5 py-2 rounded-xl bg-[#f06e5b] text-white text-xs font-bold shadow-md hover:opacity-95 transition-all flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5 rotate-180" />
                  <span>Oturum Aç</span>
                </button>
              </div>
            );
          }

          const userInitials = userName
            .split(' ')
            .filter(Boolean)
            .map((n: string) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2) || 'U';
          const roleSubtitle = tenantName || (
            currentUserRole === 'HSE_SPECIALIST'
              ? 'İSG Uzmanı'
              : currentUserRole === 'SITE_MANAGER'
              ? 'Şantiye Şefi'
              : currentUserRole === 'PURCHASING'
              ? 'Satınalma Müdürü'
              : currentUserRole === 'ARCHITECT'
              ? 'Şantiye Mimarı'
              : 'Şirket Yöneticisi'
          );

          return (
            <div className={`flex items-center gap-2 pl-2 border-l ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] text-white font-black flex items-center justify-center text-xs shrink-0 shadow-md shadow-rose-500/20">
                {userInitials}
              </div>

              <div className="hidden sm:block leading-tight">
                <div className={`text-xs font-extrabold ${effectiveTextTitle}`}>{userName}</div>
                <div className="text-[10px] text-[#f06e5b] font-semibold">{roleSubtitle}</div>
              </div>

              <button
                onClick={handleLogout || (() => { if (typeof window !== 'undefined') { localStorage.removeItem('accessToken'); localStorage.removeItem('user'); window.location.href = '/login'; } })}
                className={`p-2.5 rounded-xl border transition-all ml-1 ${
                  isDarkMode
                    ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700'
                    : 'bg-slate-100 border-slate-300 text-rose-600 hover:bg-slate-200'
                }`}
                title="Güvenli Çıkış Yap"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          );
        })()}
      </div>
    </header>
  );
};
