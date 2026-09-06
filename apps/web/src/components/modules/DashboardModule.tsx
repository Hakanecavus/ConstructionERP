'use client';

import React from 'react';
import {
  LayoutDashboard,
  Building2,
  TrendingUp,
  Truck,
  Users,
  Package,
  Calendar,
  Clock,
  Plus,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sun,
  ShoppingCart,
  Briefcase,
  ClipboardCheck,
  ShieldAlert,
  DollarSign,
  FileText,
  Award,
  Wrench,
  Check,
  ChevronRight,
  ShieldCheck,
  PieChart as PieIcon,
  BarChart3,
  Activity,
} from 'lucide-react';
import { formatDateTimeTR } from '../../utils/exportUtils';
import { CustomRole, hasPermission } from '../../types/rbac';

interface DashboardModuleProps {
  projects: any[];
  selectedProjectId?: string;
  tasks: any[];
  concreteSlips: any[];
  dailyReports: any[];
  materialRequests: any[];
  personnel: any[];
  subcontractorContracts?: any[];
  subcontractorPayments?: any[];
  procurementRfqs?: any[];
  qualityChecklists?: any[];
  punchListItems?: any[];
  hseInspections?: any[];
  equipmentList?: any[];
  currentUserRole?: string;
  currentUser?: any;
  customRoles?: CustomRole[];
  setActiveTab?: (tab: any) => void;
  handleOpenModal?: (type: string) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  projects,
  tasks,
  concreteSlips,
  dailyReports,
  materialRequests,
  personnel,
  subcontractorContracts = [],
  subcontractorPayments = [],
  procurementRfqs = [],
  qualityChecklists = [],
  punchListItems = [],
  hseInspections = [],
  equipmentList = [],
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  currentUser,
  setActiveTab = () => {},
  handleOpenModal = () => {},
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
  badgeCoral,
  badgeGreen,
  badgeRose,
}) => {
  const [formattedDate, setFormattedDate] = React.useState<string>('');
  const [localTenantName, setLocalTenantName] = React.useState<string>('');
  const [storedHseInspections, setStoredHseInspections] = React.useState<any[]>([]);
  const [storedPunchItems, setStoredPunchItems] = React.useState<any[]>([]);
  const [storedChecklists, setStoredChecklists] = React.useState<any[]>([]);
  const [storedEquipments, setStoredEquipments] = React.useState<any[]>([]);
  const [storedProcurementRfqs, setStoredProcurementRfqs] = React.useState<any[]>([]);
  const [storedSubcontracts, setStoredSubcontracts] = React.useState<any[]>([]);
  const [storedSubpayments, setStoredSubpayments] = React.useState<any[]>([]);

  React.useEffect(() => {
    setFormattedDate(new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }));
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('user');
        if (saved) setLocalTenantName(JSON.parse(saved)?.tenantName || '');

        const savedHse = localStorage.getItem('erp_hse_inspections');
        if (savedHse) setStoredHseInspections(JSON.parse(savedHse));

        const savedPunch = localStorage.getItem('erp_quality_punch_items');
        if (savedPunch) setStoredPunchItems(JSON.parse(savedPunch));

        const savedChecklists = localStorage.getItem('erp_quality_checklists');
        if (savedChecklists) setStoredChecklists(JSON.parse(savedChecklists));

        const savedEquipments = localStorage.getItem('erp_equipments');
        if (savedEquipments) setStoredEquipments(JSON.parse(savedEquipments));

        const savedRfqs = localStorage.getItem('erp_procurement_rfqs');
        if (savedRfqs) setStoredProcurementRfqs(JSON.parse(savedRfqs));

        const savedSubcontracts = localStorage.getItem('erp_subcontractor_contracts');
        if (savedSubcontracts) setStoredSubcontracts(JSON.parse(savedSubcontracts));

        const savedSubpayments = localStorage.getItem('erp_subcontractor_payments');
        if (savedSubpayments) setStoredSubpayments(JSON.parse(savedSubpayments));
      } catch (e) {}
    }
  }, []);

  const effectiveHseInspections = hseInspections && hseInspections.length > 0 ? hseInspections : storedHseInspections;
  const effectivePunchListItems = punchListItems && punchListItems.length > 0 ? punchListItems : storedPunchItems;
  const effectiveQualityChecklists = qualityChecklists && qualityChecklists.length > 0 ? qualityChecklists : storedChecklists;
  const effectiveEquipmentList = equipmentList && equipmentList.length > 0 ? equipmentList : storedEquipments;
  const effectiveProcurementRfqs = procurementRfqs && procurementRfqs.length > 0 ? procurementRfqs : storedProcurementRfqs;
  const effectiveSubcontractorContracts = subcontractorContracts && subcontractorContracts.length > 0 ? subcontractorContracts : storedSubcontracts;
  const effectiveSubcontractorPayments = subcontractorPayments && subcontractorPayments.length > 0 ? subcontractorPayments : storedSubpayments;

  const roleKey = currentUserRole || 'IT_ADMIN';
  const isITAdmin = roleKey === 'IT_ADMIN' || roleKey === 'SYSTEM_ADMIN' || roleKey === 'Sistem Yöneticisi (IT Admin)';

  // Permissions
  const canSeeProcurement = hasPermission(roleKey, 'page:procurement', customRoles);
  const canSeeSubcontractors = hasPermission(roleKey, 'page:subcontractors', customRoles);
  const canSeeQuality = hasPermission(roleKey, 'page:quality', customRoles);
  const canSeeHse = hasPermission(roleKey, 'page:hse', customRoles);
  const canSeeQuantities = hasPermission(roleKey, 'page:quantities', customRoles);
  const canSeeTasks = hasPermission(roleKey, 'page:tasks', customRoles);
  const canSeeConcrete = hasPermission(roleKey, 'page:concrete', customRoles);
  const canSeeDaily = hasPermission(roleKey, 'page:daily', customRoles);
  const canSeeProjects = hasPermission(roleKey, 'page:projects', customRoles);

  // Compute overall completion stats
  const activeProjects = projects.filter((p) => !p.isCancelled);

  let totalItemsCount = 0;
  let totalPercentSum = 0;

  activeProjects.forEach((proj) => {
    (proj.workItems || []).forEach((wi: any) => {
      totalItemsCount++;
      const p = Math.min(100, (wi.completedQuantity / wi.targetQuantity) * 100);
      totalPercentSum += isNaN(p) ? 0 : p;
    });
  });

  const overallAvgProgress = totalItemsCount > 0 ? Math.round((totalPercentSum / totalItemsCount) * 10) / 10 : 0;

  // New Module Calculations
  const activeRfqsCount = effectiveProcurementRfqs.filter((r) => r.status === 'OPEN').length;
  const awardedRfqsCount = effectiveProcurementRfqs.filter((r) => r.status === 'AWARDED' || r.status === 'PO_ISSUED').length;

  const totalPaidSubcontractorAmount = effectiveSubcontractorPayments
    .filter((p) => p.status === 'APPROVED' || p.status === 'PAID')
    .reduce((sum, p) => sum + (p.netAmount || 0), 0);

  const pendingSubcontractorPaymentsCount = effectiveSubcontractorPayments.filter((p) => p.status === 'PENDING_APPROVAL').length;

  const openPunchCount = effectivePunchListItems.filter((p) => !p.isCancelled && (p.status === 'OPEN' || p.status === 'IN_PROGRESS')).length;
  const criticalPunchCount = effectivePunchListItems.filter((p) => !p.isCancelled && (p.severity === 'MAJOR' || p.severity === 'CRITICAL')).length;

  const activeHseRiskCount = effectiveHseInspections.filter(
    (h) => !h.isCancelled && h.status !== 'RESOLVED' && h.status !== 'CLOSED' && h.status !== 'COMPLETED'
  ).length;

  const cardSubBg = isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200/80';

  // --- PIE / DONUT CHART DATA (DYNAMIC FROM SUBCONTRACTOR CONTRACTS & RFQS) ---
  const totalSubcontractorBudget = effectiveSubcontractorContracts.reduce((sum, c) => {
    const itemsTotal = (c.items || []).reduce((s: number, i: any) => s + ((i.unitPrice || 0) * (i.contractQuantity || 1)), 0);
    return sum + (itemsTotal || parseFloat(c.contractAmount) || 0);
  }, 0);

  const tradeMap: Record<string, number> = {};
  effectiveSubcontractorContracts.forEach((c) => {
    const tradeName = c.trade || c.title || 'Diğer İmalatlar';
    const itemsTotal = (c.items || []).reduce((s: number, i: any) => s + ((i.unitPrice || 0) * (i.contractQuantity || 1)), 0);
    const amount = itemsTotal || parseFloat(c.contractAmount) || 0;
    tradeMap[tradeName] = (tradeMap[tradeName] || 0) + amount;
  });

  const tradeColors = ['#f06e5b', '#38bdf8', '#34d399', '#a78bfa', '#fbbf24', '#f43f5e'];
  const tradeKeys = Object.keys(tradeMap);

  const pieSlices = tradeKeys.length > 0
    ? tradeKeys.map((trade, idx) => {
        const val = totalSubcontractorBudget > 0 ? Math.round((tradeMap[trade] / totalSubcontractorBudget) * 100) : 0;
        return {
          label: trade,
          value: val,
          color: tradeColors[idx % tradeColors.length],
          text: `%${val}`,
        };
      })
    : [];

  const circumference = 2 * Math.PI * 40;
  let accumulatedOffset = 0;

  const totalBudgetVolumeText = totalSubcontractorBudget >= 1_000_000
    ? `₺${(totalSubcontractorBudget / 1_000_000).toFixed(2)}M`
    : totalSubcontractorBudget > 0
    ? `₺${(totalSubcontractorBudget / 1_000).toFixed(0)} B`
    : '₺0';

  // --- BAR CHART DATA (DYNAMIC FROM CONCRETE SLIPS & WORK ITEMS) ---
  const totalConcreteVolume = concreteSlips.reduce((sum, s) => sum + (parseFloat(s.m3Amount || s.quantity) || 0), 0);

  const monthlyMap: Record<string, { planned: number; actual: number }> = {};
  concreteSlips.forEach((slip) => {
    const dateObj = slip.createdAt ? new Date(slip.createdAt) : slip.date ? new Date(slip.date) : new Date();
    const monthName = dateObj.toLocaleDateString('tr-TR', { month: 'long' });
    const amount = parseFloat(slip.m3Amount || slip.quantity) || 0;
    if (!monthlyMap[monthName]) {
      monthlyMap[monthName] = { planned: Math.round(amount * 1.1), actual: 0 };
    }
    monthlyMap[monthName].actual += amount;
  });

  const barMonthlyData = Object.keys(monthlyMap).map((month) => ({
    month,
    planned: monthlyMap[month].planned,
    actual: monthlyMap[month].actual,
  }));

  const maxBarVal = Math.max(100, ...barMonthlyData.map((d) => Math.max(d.planned, d.actual)));

  const plannedTotalSum = barMonthlyData.reduce((sum, d) => sum + d.planned, 0);
  const actualTotalSum = barMonthlyData.reduce((sum, d) => sum + d.actual, 0);
  const concreteCompletionRate = plannedTotalSum > 0 ? (Math.round((actualTotalSum / plannedTotalSum) * 1000) / 10).toFixed(1) : '100.0';

  // --- RADIAL GAUGE SKORLARI (DYNAMIC FROM HSE & QUALITY) ---
  const activeHseItems = effectiveHseInspections.filter((h) => !h.isCancelled);
  const totalHse = activeHseItems.length;
  const closedHse = activeHseItems.filter(
    (h) => h.status === 'RESOLVED' || h.status === 'CLOSED' || h.status === 'COMPLETED'
  ).length;
  const hseScore = totalHse > 0 ? Math.round((closedHse / totalHse) * 100) : 100;

  const activePunchItems = effectivePunchListItems.filter((p) => !p.isCancelled);
  const totalPunch = activePunchItems.length;
  const closedPunch = activePunchItems.filter(
    (p) => p.status === 'CLOSED' || p.status === 'RESOLVED' || p.status === 'VERIFIED'
  ).length;
  const punchScore = totalPunch > 0 ? Math.round((closedPunch / totalPunch) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* WELCOME BANNER & QUICK ACTIONS */}
      <div className={`p-6 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden ${cardBg}`}>
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold text-emerald-500 uppercase tracking-wide">
              {formattedDate || 'Şantiye Canlı Takip Paneli'}
            </span>
          </div>
          <h2 className={`text-2xl font-black ${textTitle}`}>
            Hoş Geldiniz, {currentUser?.tenantName || localTenantName || 'İnşaat'} ERP Yönetim Merkezi
          </h2>
          <p className={`text-xs ${textSub}`}>
            Kullanıcı unvanınıza ve tanımlı yetki matrisinize özelleştirilmiş canlı şantiye yönetim ve istatistik paneli.
          </p>
        </div>
      </div>

      {/* TOP KPI CARDS GRID (DYNAMICALLY FILTERED BY ROLE PERMISSIONS) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* KPI 1: Aktif Şantiyeler (VISIBLE TO ADMIN & PROJECT MANAGERS) */}
        {(canSeeProjects || isITAdmin) && (
          <div
            onClick={() => setActiveTab('projects')}
            className={`p-4 rounded-2xl border space-y-2 cursor-pointer transition-all hover:scale-[1.02] ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400">Aktif Şantiyeler</span>
              <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className={`text-xl font-black ${textTitle}`}>{activeProjects.length} Proje</div>
            <div className="text-[10px] text-sky-400 font-semibold truncate">
              {activeProjects.length > 0
                ? activeProjects.slice(0, 2).map((p) => p.name).join(' & ') + (activeProjects.length > 2 ? ' +daha fazla' : ' Sahaları')
                : 'Kayıtlı Şantiye Bulunmuyor'}
            </div>
          </div>
        )}

        {/* KPI 2: Genel İlerleme (ALWAYS VISIBLE) */}
        <div
          onClick={() => canSeeQuantities && setActiveTab('quantities')}
          className={`p-4 rounded-2xl border space-y-2 cursor-pointer transition-all hover:scale-[1.02] ${cardBg}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400">Genel İlerleme</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-emerald-400">%{overallAvgProgress}</div>
          <div className="text-[10px] text-emerald-500 font-semibold truncate">
            Ortalama Tamamlanma
          </div>
        </div>

        {/* KPI 3: Satınalma İhaleleri (PERMISSION: PROCUREMENT) */}
        {canSeeProcurement && (
          <div
            onClick={() => setActiveTab('procurement')}
            className={`p-4 rounded-2xl border space-y-2 cursor-pointer transition-all hover:scale-[1.02] ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400">İhale Paketleri</span>
              <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
                <ShoppingCart className="w-4 h-4" />
              </div>
            </div>
            <div className={`text-xl font-black ${textTitle}`}>{procurementRfqs.length} İhale</div>
            <div className="text-[10px] text-teal-400 font-semibold truncate">
              {activeRfqsCount} Açık • {awardedRfqsCount} Sonuçlanan
            </div>
          </div>
        )}

        {/* KPI 4: Taşeron Hakediş (PERMISSION: SUBCONTRACTORS) */}
        {canSeeSubcontractors && (
          <div
            onClick={() => setActiveTab('subcontractors')}
            className={`p-4 rounded-2xl border space-y-2 cursor-pointer transition-all hover:scale-[1.02] ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400">Taşeron Ödemeleri</span>
              <div className="p-2 rounded-xl bg-orange-500/10 text-orange-400">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-black text-orange-400">
              ₺{(totalPaidSubcontractorAmount / 1000).toFixed(0)} Bin
            </div>
            <div className="text-[10px] text-amber-500 font-semibold truncate">
              {pendingSubcontractorPaymentsCount} Ödeme Onayda
            </div>
          </div>
        )}

        {/* KPI 5: Kalite & Punch List (PERMISSION: QUALITY) */}
        {canSeeQuality && (
          <div
            onClick={() => setActiveTab('quality')}
            className={`p-4 rounded-2xl border space-y-2 cursor-pointer transition-all hover:scale-[1.02] ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400">Kusur / Eksikler</span>
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
                <ClipboardCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-black text-rose-400">{openPunchCount} Kusur</div>
            <div className="text-[10px] text-rose-500 font-semibold truncate">
              🚨 {criticalPunchCount} Kritik Öncelikli
            </div>
          </div>
        )}

        {/* KPI 6: İSG & Risk Denetimi (PERMISSION: HSE) */}
        {canSeeHse && (
          <div
            onClick={() => setActiveTab('hse')}
            className={`p-4 rounded-2xl border space-y-2 cursor-pointer transition-all hover:scale-[1.02] ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400">İSG Saha Riskleri</span>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <ShieldAlert className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-black text-amber-400">{activeHseRiskCount} Risk</div>
            <div className="text-[10px] text-amber-500 font-semibold truncate">
              Denetim Bekleyen
            </div>
          </div>
        )}
      </div>

      {/* --- VISUAL CHARTS SECTION (BAR CHART & PIE / DONUT CHART) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* BAR CHART (LEFT 7 COLUMNS): AYLIK BETON & İMALAT HACİMLERİ (VISIBLE IF QUANTITIES/CONCRETE OR ADMIN) */}
        {(canSeeQuantities || canSeeConcrete || isITAdmin) && (
          <div className={`${(canSeeProcurement || canSeeSubcontractors || isITAdmin) ? 'lg:col-span-7' : 'lg:col-span-12'} p-6 rounded-3xl border space-y-4 overflow-hidden ${cardBg}`}>
            <div className={`flex items-center justify-between border-b pb-3.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                  <BarChart3 className="w-5 h-5 text-indigo-500" />
                  <span>Aylık İmalat & Beton Döküm Hacimleri (m³)</span>
                </h3>
                <p className={`text-xs mt-0.5 ${textSub}`}>Hedeflenen metraj ile gerçekleşen beton döküm hacmi karşılaştırması</p>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className={`w-3 h-3 rounded-md inline-block ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />
                  <span className={`${textSub} text-[11px]`}>Hedeflenen</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-gradient-to-r from-[#f06e5b] to-emerald-400 inline-block" />
                  <span className="text-emerald-500 font-extrabold text-[11px]">Gerçekleşen</span>
                </div>
              </div>
            </div>

            {/* SVG BAR CHART DISPLAY */}
            {barMonthlyData.length === 0 ? (
              <div className={`p-8 text-center rounded-2xl border ${isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <BarChart3 className="w-8 h-8 text-indigo-400/60 mx-auto" />
                <p className="font-bold text-xs text-slate-300">Henüz İmalat veya Beton Döküm Kaydı Bulunmuyor</p>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                  Beton döküm irsaliyeleri veya metrajlar sisteme girildikçe aylık imalat grafiği otomatik hesaplanacaktır.
                </p>
              </div>
            ) : (
              <div className={`p-4 rounded-2xl border w-full overflow-hidden ${isDarkMode ? 'bg-slate-950/40 border-slate-800/80' : 'bg-slate-50/50 border-slate-200'}`}>
                <div className="h-44 w-full flex items-end justify-between gap-1 sm:gap-2 pt-6 pb-1 px-1 sm:px-2 border-b border-dashed border-slate-700/30 relative">
                  {barMonthlyData.map((d, i) => {
                    const plannedHeight = Math.min(100, Math.max(8, (d.planned / maxBarVal) * 100));
                    const actualHeight = Math.min(100, Math.max(8, (d.actual / maxBarVal) * 100));
                    const isFirst = i === 0;
                    const isLast = i === barMonthlyData.length - 1;

                    return (
                      <div key={i} className="flex-1 min-w-0 flex flex-col items-center h-full justify-end group relative">
                        <div className={`absolute -top-7 opacity-0 group-hover:opacity-100 transition-all transform group-hover:-translate-y-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shadow-xl whitespace-nowrap z-20 pointer-events-none ${
                          isFirst ? 'left-0' : isLast ? 'right-0' : 'left-1/2 -translate-x-1/2'
                        } ${
                          isDarkMode ? 'bg-slate-900 text-white border-slate-700' : 'bg-white text-slate-900 border-slate-300'
                        }`}>
                          🎯 {d.planned}m³ | 📦 {d.actual}m³
                        </div>

                        <div className="flex items-end justify-center gap-1 sm:gap-1.5 w-full h-full pb-1">
                          <div
                            className={`w-2.5 sm:w-3.5 md:w-4 rounded-t-md transition-all duration-500 ${
                              isDarkMode ? 'bg-slate-700/80 hover:bg-slate-600' : 'bg-slate-300 hover:bg-slate-400'
                            }`}
                            style={{ height: `${plannedHeight}%` }}
                            title={`Hedeflenen: ${d.planned} m³`}
                          />
                          <div
                            className="w-2.5 sm:w-3.5 md:w-4 bg-gradient-to-t from-[#f06e5b] via-amber-500 to-emerald-400 rounded-t-md transition-all duration-500 shadow-sm group-hover:brightness-110"
                            style={{ height: `${actualHeight}%` }}
                            title={`Gerçekleşen: ${d.actual} m³`}
                          />
                        </div>

                        <span className={`text-[10px] sm:text-[11px] font-bold mt-1 transition-colors truncate max-w-full text-center ${textSub}`}>
                          {d.month}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className={`flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium px-1 pt-3 ${textSub}`}>
                  <span>📊 Toplam Döküm: <strong className={textTitle}>{totalConcreteVolume.toLocaleString('tr-TR')} m³</strong></span>
                  <span>⚡ Metraj Tamamlanma Başarısı: <strong className="text-emerald-500 font-extrabold">%{concreteCompletionRate}</strong></span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PIE / DONUT CHART (RIGHT 5 COLUMNS): ŞANTİYE HARCAMA & İHALE DAĞILIMI */}
        {(canSeeProcurement || canSeeSubcontractors || isITAdmin) && (
          <div className={`${(canSeeQuantities || canSeeConcrete || isITAdmin) ? 'lg:col-span-5' : 'lg:col-span-12'} p-6 rounded-3xl border space-y-4 ${cardBg}`}>
            <div className={`border-b pb-3.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <PieIcon className="w-5 h-5 text-[#f06e5b]" />
                <span>Saha Harcama & Kalem Dağılımı (Pie Chart)</span>
              </h3>
              <p className={`text-xs mt-0.5 ${textSub}`}>İmalat disiplinlerine göre bütçe ve ihale payları</p>
            </div>

            {/* SVG PIE / DONUT CHART DISPLAY */}
            {pieSlices.length === 0 ? (
              <div className={`p-8 text-center rounded-2xl border ${isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <PieIcon className="w-8 h-8 text-[#f06e5b]/60 mx-auto" />
                <p className="font-bold text-xs text-slate-300">Henüz Bütçe veya Harcama Kalemi Yok</p>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                  Taşeron sözleşmeleri ve hakedişler eklendikçe disiplin bazlı harcama dağılımı burada gösterilecektir.
                </p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-2">
                <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    {pieSlices.map((slice, i) => {
                      const dashLength = (slice.value / 100) * circumference;
                      const strokeOffset = accumulatedOffset;
                      accumulatedOffset -= dashLength;

                      return (
                        <circle
                          key={i}
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke={slice.color}
                          strokeWidth="14"
                          strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                          strokeDashoffset={strokeOffset}
                          className="transition-all duration-500 hover:opacity-80 hover:stroke-[16] cursor-pointer"
                        />
                      );
                    })}
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className={`text-xl font-black tracking-tight ${textTitle}`}>{totalBudgetVolumeText}</span>
                    <span className={`text-[10px] ${textSub} font-bold uppercase tracking-wider`}>Bütçe Hacmi</span>
                  </div>
                </div>

                <div className="space-y-3 flex-1 w-full">
                  {pieSlices.map((slice, i) => (
                    <div key={i} className={`flex items-center justify-between text-xs p-2.5 rounded-xl border ${
                      isDarkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-3 h-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: slice.color }} />
                        <span className={`font-extrabold ${textTitle} truncate`}>{slice.label}</span>
                      </div>
                      <span className="font-mono font-black shrink-0" style={{ color: slice.color }}>{slice.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* SECTION 2: RADIAL GAUGE SKORLARI & SATINALMA İHALE ÖZETİ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* RADIAL GAUGES (PERMISSION: HSE OR QUALITY OR ADMIN) */}
        {(canSeeHse || canSeeQuality || isITAdmin) && (
          <div className={`${canSeeProcurement ? 'lg:col-span-4' : 'lg:col-span-12'} p-6 rounded-3xl border space-y-4 ${cardBg}`}>
            <div className={`border-b pb-3.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Activity className="w-5 h-5 text-emerald-400" />
                <span>Kalite & İSG Performans Skorları</span>
              </h3>
              <p className={`text-xs mt-0.5 ${textSub}`}>Saha denetim ve kusur çözüm başarı oranları</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {/* Radial Donut 1 */}
              <div className={`flex flex-col items-center text-center p-3.5 rounded-2xl border space-y-2 ${cardSubBg}`}>
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className={isDarkMode ? 'text-slate-800' : 'text-slate-200'}
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-emerald-400"
                      strokeDasharray={`${hseScore}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-lg font-black text-emerald-400">%{hseScore}</span>
                  </div>
                </div>
                <div>
                  <div className={`text-xs font-extrabold ${textTitle}`}>İSG Uyum İndeksi</div>
                  <div className={`text-[10px] ${textSub}`}>{totalHse > 0 ? `${closedHse}/${totalHse} Denetim` : 'Denetim Kaydı Yok'}</div>
                </div>
              </div>

              {/* Radial Donut 2 */}
              <div className={`flex flex-col items-center text-center p-3.5 rounded-2xl border space-y-2 ${cardSubBg}`}>
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className={isDarkMode ? 'text-slate-800' : 'text-slate-200'}
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-indigo-400"
                      strokeDasharray={`${punchScore}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-lg font-black text-indigo-400">%{punchScore}</span>
                  </div>
                </div>
                <div>
                  <div className={`text-xs font-extrabold ${textTitle}`}>Punch List Çözümü</div>
                  <div className={`text-[10px] ${textSub}`}>{totalPunch > 0 ? `${closedPunch}/${totalPunch} Çözüldü` : 'Kusur Kaydı Yok'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TABLO: SATINALMA & İHALE PAKETLERİ GENEL DURUMU (PERMISSION: PROCUREMENT) */}
        {canSeeProcurement && (
          <div className={`${(canSeeHse || canSeeQuality || isITAdmin) ? 'lg:col-span-8' : 'lg:col-span-12'} p-6 rounded-3xl border space-y-4 ${cardBg}`}>
            <div className={`flex items-center justify-between border-b pb-3.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                  <ShoppingCart className="w-5 h-5 text-teal-400" />
                  <span>Satınalma & İhale Paketleri Özeti</span>
                </h3>
                <p className={`text-xs mt-0.5 ${textSub}`}>Açık teklif paketleri, tedarikçi teklif sayıları ve durumları</p>
              </div>

              <button
                onClick={() => setActiveTab('procurement')}
                className="text-xs font-bold text-teal-500 hover:underline flex items-center gap-1 shrink-0"
              >
                <span>İhalelere Git</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {procurementRfqs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className={`border-b text-[10px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                      <th className="pb-2.5">İhale Paketi</th>
                      <th className="pb-2.5">Şantiye</th>
                      <th className="pb-2.5 text-center">Teklif</th>
                      <th className="pb-2.5 text-right">Durum</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y font-semibold ${isDarkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
                    {procurementRfqs.slice(0, 4).map((rfq) => {
                      const bidsCount = (rfq.supplierBids || []).length;
                      return (
                        <tr key={rfq.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/20' : 'hover:bg-slate-50'}`}>
                          <td className="py-2.5">
                            <div className={`font-bold ${textTitle}`}>{rfq.title}</div>
                            <div className={`text-[10px] font-mono ${textSub}`}>{rfq.quantity} {rfq.unit}</div>
                          </td>
                          <td className={`py-2.5 text-[11px] truncate max-w-[120px] ${textSub}`}>{rfq.projectName}</td>
                          <td className="py-2.5 text-center">
                            <span className="px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-500 text-[11px] font-bold">
                              {bidsCount} Teklif
                            </span>
                          </td>
                          <td className="py-2.5 text-right">
                            {rfq.status === 'OPEN' && (
                              <span className="px-2 py-1 rounded-lg bg-amber-500/15 text-amber-500 text-[10px] font-extrabold">
                                ⏳ TEKLİF TOPLANINIYOR
                              </span>
                            )}
                            {rfq.status === 'AWARDED' && (
                              <span className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 text-[10px] font-extrabold">
                                ✓ KAZANAN SEÇİLDİ
                              </span>
                            )}
                            {rfq.status === 'PO_ISSUED' && (
                              <span className="px-2 py-1 rounded-lg bg-sky-500/15 text-sky-500 text-[10px] font-extrabold">
                                📦 PO SİPARİŞİ
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={`p-4 text-center text-xs ${textSub}`}>Henüz ihale kaydı bulunmuyor.</div>
            )}
          </div>
        )}

      </div>

      {/* SECTION 3: TAŞERON HAKEDİŞ FİNANSAL TABLOSU & KALİTE PUNCH LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* TABLO: TAŞERON SÖZLEŞME & HAKEDİŞ ÖDEME DURUMLARI (PERMISSION: SUBCONTRACTORS) */}
        {canSeeSubcontractors && (
          <div className={`${canSeeQuality ? 'lg:col-span-1' : 'lg:col-span-2'} p-6 rounded-3xl border space-y-4 ${cardBg}`}>
            <div className={`flex items-center justify-between border-b pb-3.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                  <Briefcase className="w-5 h-5 text-orange-400" />
                  <span>Taşeron Sözleşme & Hakediş Finansal İlerlemesi</span>
                </h3>
                <p className={`text-xs mt-0.5 ${textSub}`}>Sözleşme tutarları, ödenen hakedişler ve kesintiler</p>
              </div>

              <button
                onClick={() => setActiveTab('subcontractors')}
                className="text-xs font-bold text-orange-500 hover:underline flex items-center gap-1 shrink-0"
              >
                <span>Hakedişlere Git</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {subcontractorContracts.length > 0 ? (
              <div className="space-y-3.5">
                {subcontractorContracts.slice(0, 3).map((contract) => {
                  const contractItemsTotal = (contract.items || []).reduce((s: number, i: any) => s + (i.unitPrice * i.contractQuantity), 0);
                  const approvedPayments = subcontractorPayments
                    .filter((p) => p.contractId === contract.id && (p.status === 'APPROVED' || p.status === 'PAID'))
                    .reduce((s, p) => s + (p.netAmount || 0), 0);

                  const paidRatio = contractItemsTotal > 0 ? Math.min(100, Math.round((approvedPayments / contractItemsTotal) * 100)) : 0;

                  return (
                    <div key={contract.id} className={`p-3.5 rounded-2xl border space-y-2.5 ${cardSubBg}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className={`font-extrabold text-xs ${textTitle}`}>{contract.subcontractorName}</div>
                          <div className={`text-[10px] ${textSub}`}>{contract.trade} • {contract.contractNo}</div>
                        </div>

                        <div className="text-right">
                          <div className="text-xs font-black text-orange-500">₺{approvedPayments.toLocaleString('tr-TR')}</div>
                          <div className={`text-[10px] font-medium ${textSub}`}>Ödenen Net / ₺{contractItemsTotal.toLocaleString('tr-TR')}</div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className={`flex justify-between text-[10px] font-bold ${textSub}`}>
                          <span>Hakediş İlerleme Oranı</span>
                          <span className="text-emerald-500 font-black">%{paidRatio}</span>
                        </div>
                        <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                          <div className="h-full bg-gradient-to-r from-orange-500 to-emerald-400 rounded-full" style={{ width: `${paidRatio}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={`p-4 text-center text-xs ${textSub}`}>Kayıtlı taşeron sözleşmesi bulunmuyor.</div>
            )}
          </div>
        )}

      {/* TABLO: KRİTİK KALİTE KUSURLARI VE EKSİK LİSTESİ (PERMISSION: QUALITY) */}
        {canSeeQuality && (
          <div className={`${canSeeSubcontractors ? 'lg:col-span-1' : 'lg:col-span-2'} p-6 rounded-3xl border space-y-4 ${cardBg}`}>
            <div className={`flex items-center justify-between border-b pb-3.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                  <ClipboardCheck className="w-5 h-5 text-rose-400" />
                  <span>Kritik Kalite Kusurları & Eksik Listesi</span>
                </h3>
                <p className={`text-xs mt-0.5 ${textSub}`}>Acil giderilmesi gereken şantiye imalat eksikleri</p>
              </div>

              <button
                onClick={() => setActiveTab('quality')}
                className="text-xs font-bold text-rose-500 hover:underline flex items-center gap-1 shrink-0"
              >
                <span>Tüm Punch List</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {effectivePunchListItems.length > 0 ? (
              <div className="space-y-2.5">
                {effectivePunchListItems.slice(0, 3).map((item) => (
                  <div key={item.id} className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${cardSubBg}`}>
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          item.severity === 'MAJOR' || item.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                        }`}>
                          {item.severity === 'MAJOR' ? '🚨 KRİTİK' : '⚠️ STANDART'}
                        </span>
                        <span className={`text-[10px] truncate ${textSub}`}>{item.location}</span>
                      </div>
                      <div className={`font-bold truncate ${textTitle}`}>{item.title}</div>
                      <div className="text-[10px] text-indigo-500 font-semibold">Sorumlu: {item.assignedSubcontractor || 'Genel Saha Ekibi'}</div>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className={`px-2 py-1 rounded-lg text-[10px] font-extrabold ${
                        item.status === 'RESOLVED' || item.status === 'VERIFIED'
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-amber-500/20 text-amber-500'
                      }`}>
                        {item.status === 'RESOLVED' ? '✓ GİDERİLDİ' : item.status === 'VERIFIED' ? '✓ ONAYLANDI' : '⏰ AÇIK'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`p-4 text-center text-xs ${textSub}`}>Açık kusur kaydı bulunmuyor.</div>
            )}
          </div>
        )}

      </div>

      {/* SECTION 4: PROJECT PROGRESS & RECENT FIELD ACTIVITIES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT 2 COLUMNS: PROJECTS PROGRESS SUMMARY (PERMISSION: QUANTITIES OR TASKS OR ADMIN) */}
        {(canSeeQuantities || canSeeTasks || isITAdmin) && (
          <div className={`${(canSeeConcrete || canSeeDaily || isITAdmin) ? 'lg:col-span-2' : 'lg:col-span-3'} p-6 rounded-3xl border space-y-5 ${cardBg}`}>
            <div className={`flex items-center justify-between border-b pb-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                  <TrendingUp className="w-5 h-5 text-[#f06e5b]" />
                  <span>Şantiye İmalat İlerleme Durumları (%)</span>
                </h3>
                <p className={`text-xs mt-0.5 ${textSub}`}>Tüm projelerin imalat kalemleri ve tamamlanma yüzdeleri</p>
              </div>

              {canSeeQuantities && (
                <button
                  onClick={() => setActiveTab('quantities')}
                  className="text-xs font-bold text-[#f06e5b] hover:underline flex items-center gap-1"
                >
                  <span>Tüm Metrajları Gör</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-6">
              {activeProjects.map((proj) => {
                const workItems = proj.workItems || [];
                let projPercentSum = 0;
                workItems.forEach((wi: any) => {
                  const p = Math.min(100, (wi.completedQuantity / wi.targetQuantity) * 100);
                  projPercentSum += isNaN(p) ? 0 : p;
                });
                const projAvgPercent = workItems.length > 0 ? Math.round((projPercentSum / workItems.length) * 10) / 10 : 0;

                return (
                  <div key={proj.id} className={`p-5 rounded-2xl border space-y-3.5 ${cardSubBg}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className={`font-extrabold text-sm ${textTitle}`}>{proj.name}</h4>
                        <p className={`text-xs ${textSub}`}>{proj.city} / {proj.district}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-lg font-black text-[#f06e5b]">{projAvgPercent}%</span>
                        <div className={`text-[10px] font-semibold ${textSub}`}>Genel İlerleme</div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className={`w-full h-2.5 rounded-full overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                      <div
                        className="h-full bg-gradient-to-r from-[#f06e5b] via-amber-500 to-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(3, projAvgPercent))}%` }}
                      />
                    </div>

                    {/* Work items preview */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {workItems.slice(0, 4).map((wi: any) => {
                        const itemPercent = Math.round(Math.min(100, (wi.completedQuantity / wi.targetQuantity) * 100) * 10) / 10;
                        return (
                          <div key={wi.id} className={`p-2.5 rounded-xl border text-xs flex justify-between items-center ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
                            <span className={`font-bold flex-1 truncate mr-2 ${textTitle}`}>{wi.name}</span>
                            <span className="font-extrabold text-[#f06e5b] text-[11px] shrink-0">{itemPercent}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* RIGHT 1 COLUMN: RECENT ACTIVITIES FEED (PERMISSION: CONCRETE OR DAILY OR ADMIN) */}
        {(canSeeConcrete || canSeeDaily || isITAdmin) && (
          <div className={`${(canSeeQuantities || canSeeTasks || isITAdmin) ? 'lg:col-span-1' : 'lg:col-span-3'} p-6 rounded-3xl border space-y-5 ${cardBg}`}>
            <div className={`border-b pb-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Clock className="w-5 h-5 text-emerald-400" />
                <span>Son Saha Faaliyetleri</span>
              </h3>
              <p className={`text-xs mt-0.5 ${textSub}`}>Son dökümler ve saha raporları</p>
            </div>

            <div className="space-y-3">
              {canSeeConcrete && concreteSlips.slice(0, 3).map((slip) => (
                <div key={slip.id} className={`p-3.5 rounded-2xl border text-xs space-y-1 ${cardSubBg}`}>
                  <div className={`flex items-center justify-between font-semibold ${textSub}`}>
                    <span className="text-[#f06e5b] font-bold">{slip.projectName}</span>
                    <span>{formatDateTimeTR(slip.pourDate)}</span>
                  </div>
                  <div className={`font-extrabold ${textTitle}`}>
                    📦 {slip.volume} m³ {slip.concreteClass} Beton Dökümü
                  </div>
                  <div className={`text-[11px] ${textSub}`}>
                    {slip.elementName} • Santral: {slip.supplierName}
                  </div>
                </div>
              ))}

              {canSeeDaily && dailyReports.slice(0, 2).map((daily) => (
                <div key={daily.id} className={`p-3.5 rounded-2xl border text-xs space-y-1 ${cardSubBg}`}>
                  <div className={`flex items-center justify-between font-semibold ${textSub}`}>
                    <span className="text-[#38bdf8] font-bold">📄 {daily.projectName}</span>
                    <span>{formatDateTimeTR(daily.reportDate)}</span>
                  </div>
                  <div className={`font-semibold line-clamp-2 ${textTitle}`}>
                    {daily.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
