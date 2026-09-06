'use client';

import React from 'react';
import Link from 'next/link';
import { ClipboardCheck, ShoppingCart, Folder, Calendar, AlertTriangle, Briefcase, ShieldAlert, LogOut, Moon, Sun, ShieldCheck, Settings, Package, Users, FileText, Truck, Ruler, CheckCircle2, Building2, LayoutDashboard, Layers, PieChart } from 'lucide-react';
import { CustomRole, hasPermission } from '../../types/rbac';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  selectedProjectId: string;
  setSelectedProjectId: (id: any) => void;
  projects: any[];
  tasks: any[];
  filteredConcreteSlips: any[];
  filteredDailyReports: any[];
  filteredPersonnel: any[];
  pendingRequestsCount: number;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  handleLogout: () => void;
  currentUserRole: string;
  setCurrentUserRole: (role: string) => void;
  customRoles?: CustomRole[];
  sidebarBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  onMobileClose?: () => void;
  isPhase1FieldTestMode?: boolean;
  tenantSubdomain?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  tenantSubdomain,
  selectedProjectId,
  setSelectedProjectId,
  projects,
  tasks,
  filteredConcreteSlips,
  filteredDailyReports,
  filteredPersonnel,
  pendingRequestsCount,
  isDarkMode,
  toggleDarkMode,
  handleLogout,
  currentUserRole,
  setCurrentUserRole,
  customRoles = [],
  sidebarBg,
  textTitle,
  textSub,
  inputBg,
  onMobileClose,
  isPhase1FieldTestMode = true,
}) => {
  const handleNavClick = (tab: string, e?: React.MouseEvent<HTMLButtonElement>) => {
    if (e) {
      e.currentTarget.blur();
    }
    setActiveTab(tab);
    if (onMobileClose) {
      onMobileClose();
    }
  };

  const isSiteManager = currentUserRole === 'SITE_MANAGER';
  const isPurchasing = currentUserRole === 'PURCHASING';
  const isArchitect = currentUserRole === 'ARCHITECT';
  const isITAdmin = currentUserRole === 'IT_ADMIN' || currentUserRole === 'PROJECT_MANAGER';

  const navButtonBase =
    'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all border border-transparent outline-none focus:outline-none focus:ring-0 focus-visible:outline-none select-none';

  return (
    <aside className={`w-64 border-r flex flex-col shrink-0 h-screen sticky top-0 overflow-hidden ${sidebarBg}`}>
      {/* LOGO & BRANDING (FIXED TOP) */}
      <div className={`p-5 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <Link href="/" className="flex items-center gap-3 outline-none focus:outline-none">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] flex items-center justify-center text-white shadow-md shadow-rose-500/20">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className={`font-extrabold text-lg leading-tight ${textTitle}`}>ConstructERP</h1>
            <span className="text-xs text-[#f06e5b] font-bold">{tenantSubdomain || 'constructerp.com'}</span>
          </div>
        </Link>
      </div>

      {/* MIDDLE SCROLLABLE CONTAINER FOR NAVIGATION & FILTERS */}
      <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-4">
          <div>
            <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${textSub}`}>
              Aktif Şantiye Seçin
            </label>
            <div className="relative">
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className={`w-full text-xs font-bold rounded-xl px-3 py-2.5 border cursor-pointer focus:outline-none focus:ring-0 appearance-none ${inputBg}`}
              >
                <option value="ALL">🌐 Tüm Şantiyeler (İcmal)</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    🏗️ {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* NAVIGATION LINKS WITH ROLE RESTRICTIONS */}
          <nav className="space-y-1">
            {/* TAB: GENEL DASHBOARD */}
            {hasPermission(currentUserRole, 'page:dashboard', customRoles) && (
              <button
                onClick={(e) => handleNavClick('dashboard', e)}
                className={`${navButtonBase} ${
                  activeTab === 'dashboard'
                    ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20 !border-transparent'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <LayoutDashboard className="w-4 h-4 text-rose-500" />
                  <span>Genel Dashboard</span>
                </div>
              </button>
            )}

            {/* TAB: SAHA METRAJ GİRİŞİ */}
            {hasPermission(currentUserRole, 'page:quantities', customRoles) && (
              <button
                onClick={(e) => handleNavClick('quantities', e)}
                className={`${navButtonBase} ${
                  activeTab === 'quantities'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <Ruler className="w-4 h-4 text-emerald-400" />
                  <span>Saha Metraj Girişi</span>
                </div>
              </button>
            )}

            {/* TAB: GÖREV & İŞ PLANLAMA */}
            {hasPermission(currentUserRole, 'page:tasks', customRoles) && (
              <button
                onClick={(e) => handleNavClick('tasks', e)}
                className={`${navButtonBase} ${
                  activeTab === 'tasks'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-sky-400" />
                  <span>Görev & İş Planlama</span>
                </div>
              </button>
            )}

            {/* TAB: BETON FİŞLERİ */}
            {hasPermission(currentUserRole, 'page:concrete', customRoles) && (
              <button
                onClick={(e) => handleNavClick('concrete', e)}
                className={`${navButtonBase} ${
                  activeTab === 'concrete'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <Truck className="w-4 h-4 text-amber-400" />
                  <span>Beton Fişleri</span>
                </div>
              </button>
            )}

            {/* TAB: ŞANTİYE GÜNLÜK RAPORU */}
            {hasPermission(currentUserRole, 'page:daily', customRoles) && (
              <button
                onClick={(e) => handleNavClick('daily', e)}
                className={`${navButtonBase} ${
                  activeTab === 'daily'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span>Şantiye Günlük Raporu</span>
                </div>
              </button>
            )}

            {/* TAB: SAHA PERSONEL YÖNETİMİ & PUANTAJ */}
            {hasPermission(currentUserRole, 'page:personnel', customRoles) && (
              <button
                onClick={(e) => handleNavClick('personnel', e)}
                className={`${navButtonBase} ${
                  activeTab === 'personnel'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 text-purple-400" />
                  <span>Personel & Puantaj</span>
                </div>
              </button>
            )}

            {/* TAB: MALZEME TALEPLERİ */}
            {hasPermission(currentUserRole, 'page:materials', customRoles) && (
              <button
                onClick={(e) => handleNavClick('materials', e)}
                className={`${navButtonBase} ${
                  activeTab === 'materials'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3 truncate text-left">
                  <Package className="w-4 h-4 text-violet-400 shrink-0" />
                  <span className="truncate">Malzeme Talepleri</span>
                </div>
              </button>
            )}

            {/* TAB: DEPO STOK & KALEM KATALOĞU */}
            {hasPermission(currentUserRole, 'page:inventory', customRoles) && (
              <button
                onClick={(e) => handleNavClick('inventory', e)}
                className={`${navButtonBase} ${
                  activeTab === 'inventory'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3 truncate text-left">
                  <Layers className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">Depo & Stok Kataloğu</span>
                </div>
              </button>
            )}

            {/* TAB: TEDARİKÇİ ANA VERİLERİ & CARİ YÖNETİMİ (FINANCE - ISOLATED IN PHASE 1) */}
            {!isPhase1FieldTestMode && hasPermission(currentUserRole, 'page:suppliers', customRoles) && (
              <button
                onClick={(e) => handleNavClick('suppliers', e)}
                className={`${navButtonBase} ${
                  activeTab === 'suppliers'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3 truncate text-left">
                  <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="truncate">Tedarikçi & Cari Yönetimi</span>
                </div>
              </button>
            )}

            {/* TAB: TAŞERON & HAKEDİŞ YÖNETİMİ */}
            {hasPermission(currentUserRole, 'page:subcontractors', customRoles) && (
              <button
                onClick={(e) => handleNavClick('subcontractors', e)}
                className={`${navButtonBase} ${
                  activeTab === 'subcontractors'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <Briefcase className="w-4 h-4 text-orange-400" />
                  <span>Taşeron & Hakediş</span>
                </div>
              </button>
            )}

            {/* TAB: İSG & SAHA DENETİMİ */}
            {hasPermission(currentUserRole, 'page:hse', customRoles) && (
              <button
                onClick={(e) => handleNavClick('hse', e)}
                className={`${navButtonBase} ${
                  activeTab === 'hse'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>İSG & Saha Denetimi</span>
                </div>
              </button>
            )}

            {/* TAB: MAKİNE & KİRALIK EKİPMAN */}
            {hasPermission(currentUserRole, 'page:equipment', customRoles) && (
              <button
                onClick={(e) => handleNavClick('equipment', e)}
                className={`${navButtonBase} ${
                  activeTab === 'equipment'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <Truck className="w-4 h-4 text-emerald-500" />
                  <span>Makine & Ekipman</span>
                </div>
              </button>
            )}

            {/* TAB: GANTT İŞ PROGRAMI */}
            {hasPermission(currentUserRole, 'page:gantt', customRoles) && (
              <button
                onClick={(e) => handleNavClick('gantt', e)}
                className={`${navButtonBase} ${
                  activeTab === 'gantt'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>Gantt İş Programı</span>
                </div>
              </button>
            )}

            {/* TAB: PAFTA & DOKÜMAN YÖNETİMİ */}
            {hasPermission(currentUserRole, 'page:documents', customRoles) && (
              <button
                onClick={(e) => handleNavClick('documents', e)}
                className={`${navButtonBase} ${
                  activeTab === 'documents'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <Folder className="w-4 h-4 text-indigo-400" />
                  <span>Pafta & Dokümanlar</span>
                </div>
              </button>
            )}

            {/* TAB: SATINALMA & TEDARİKÇİ TEKLİFLERİ (FINANCE - ISOLATED IN PHASE 1) */}
            {!isPhase1FieldTestMode && hasPermission(currentUserRole, 'page:procurement', customRoles) && (
              <button
                onClick={(e) => handleNavClick('procurement', e)}
                className={`${navButtonBase} ${
                  activeTab === 'procurement'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-4 h-4 text-teal-400" />
                  <span>Satınalma & Teklifler</span>
                </div>
              </button>
            )}

            {/* TAB: KALİTE KONTROL & PUNCH LIST (FAZ-5) */}
            {hasPermission(currentUserRole, 'page:quality', customRoles) && (
              <button
                onClick={(e) => handleNavClick('quality', e)}
                className={`${navButtonBase} ${
                  activeTab === 'quality'
                    ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                    : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                }`}
              >
                <div className="flex items-center gap-3">
                  <ClipboardCheck className="w-4 h-4 text-rose-400" />
                  <span>Kalite & Punch List</span>
                </div>
              </button>
            )}

            {/* FINANCIAL / SYSTEM MODULES -> HIDDEN FOR SITE MANAGERS & NON-ADMINS */}
            {(hasPermission(currentUserRole, 'page:projects', customRoles) || hasPermission(currentUserRole, 'page:settings', customRoles)) && (
              <>
                <div className="pt-2 pb-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-3">
                  Yönetim & Ayarlar
                </div>

                {/* TAB: ŞANTİYE BÜTÇE & SAPMA ANALİZİ (FINANCE - ISOLATED IN PHASE 1) */}
                {!isPhase1FieldTestMode && hasPermission(currentUserRole, 'page:cost_control', customRoles) && (
                  <button
                    onClick={(e) => handleNavClick('cost_control', e)}
                    className={`${navButtonBase} ${
                      activeTab === 'cost_control'
                        ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                        : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                    }`}
                  >
                    <div className="flex items-center gap-3 truncate text-left">
                      <PieChart className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="truncate">Bütçe & Sapma Analizi</span>
                    </div>
                  </button>
                )}

                {/* TAB: ŞANTİYELER & BÜTÇE */}
                {hasPermission(currentUserRole, 'page:projects', customRoles) && (
                  <button
                    onClick={(e) => handleNavClick('projects', e)}
                    className={`${navButtonBase} ${
                      activeTab === 'projects'
                        ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                        : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className="w-4 h-4 text-sky-400" />
                      <span>Şantiyeler & Bütçe</span>
                    </div>
                  </button>
                )}

                {/* TAB: SİSTEM & YETKİ AYARLARI */}
                {hasPermission(currentUserRole, 'page:settings', customRoles) && (
                  <button
                    onClick={(e) => handleNavClick('settings', e)}
                    className={`${navButtonBase} ${
                      activeTab === 'settings'
                        ? 'bg-rose-500/10 text-[#f06e5b] !border-rose-500/30'
                        : `${textSub} hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200 border-transparent`
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Settings className="w-4 h-4 text-fuchsia-400" />
                      <span>Sistem & Yetki Ayarları</span>
                    </div>
                  </button>
                )}
              </>
            )}

            {!isITAdmin && (
              <div className="mt-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-700 dark:text-amber-300 space-y-1">
                <div className="font-extrabold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  <span>Saha Yetki Modu Aktif</span>
                </div>
                <p className="text-[10px] leading-tight opacity-90">
                  Menü alanları ve modül erişimleri tanımlı rolünüzün yetki matrisine göre filtrelenmiştir.
                </p>
              </div>
            )}
          </nav>
      </div>
    </aside>
  );
};
