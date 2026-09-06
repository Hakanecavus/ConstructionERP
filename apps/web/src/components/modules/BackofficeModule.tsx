'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Building,
  Plus,
  Tag,
  CreditCard,
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock,
  Filter,
  X,
  Key,
  DollarSign,
  Gift,
  Edit,
  Power,
  RotateCcw,
  Trash2,
  Bell,
  ArrowUpRight,
} from 'lucide-react';

export interface TenantCompany {
  id: string;
  name: string;
  subdomain?: string;
  dbName?: string;
  adminEmail: string;
  adminName: string;
  plan: 'ENTERPRISE' | 'PROFESSIONAL' | 'STARTER' | 'TRIAL';
  mrr: number; // Monthly recurring revenue in TL
  licenseStartDate: string;
  licenseEndDate: string;
  nextBillingDate?: string;
  billingCycleDay?: number;
  activeUsersCount: number;
  activeProjectsCount: number;
  maxProjectsAllowed?: number;
  maxUsersAllowed?: number;
  status: 'ACTIVE' | 'EXPIRING' | 'CANCELLED' | 'PAST_DUE' | 'SUSPENDED';
}

export interface CouponCode {
  id: string;
  code: string;
  discountPercentage: number;
  maxUsages: number;
  currentUsages: number;
  expiryDate: string;
  isActive: boolean;
}

export interface SaaSPlanItem {
  id: string;
  name: string;
  code: string;
  monthlyPrice: number;
  maxProjects: number;
  maxUsers: number;
  includedModules: string[];
  description?: string;
  badgeTag?: string;
  isPopular?: boolean;
  isPublic?: boolean;
  isActive: boolean;
}

export const AVAILABLE_MODULES = [
  { key: 'daily_reports', label: '📋 Günlük Şantiye Raporları', desc: 'Saha şantiye günlük çalışma ve hava durumu kayıtları' },
  { key: 'concrete_slips', label: '🚚 Beton İrsaliye & Laboratuvar', desc: 'Beton sınıfı, irsaliye No, mikser ve kırım testi takibi' },
  { key: 'material_requisitions', label: '📦 Malzeme Talepleri & Satınalma', desc: 'Merkez onaylı malzeme talep ve şantiye teslimat yönetimi' },
  { key: 'inventory', label: '🏭 Stok & Depo Envanteri', desc: 'Şantiye depo kritik stok seviyeleri ve envanter takibi' },
  { key: 'gantt', label: '📊 İş Programı & Gantt Şeması', desc: 'İş kalemi ilerlemeleri, hedef miktarlar ve zaman planı' },
  { key: 'quality', label: '🔍 Kalite Kontrol & QA/QC', desc: 'Saha kalite denetimi ve uygunsuzluk kayıtları' },
  { key: 'hse', label: '🦺 İSG (HSE) & Şantiye Güvenliği', desc: 'İş sağlığı ve güvenliği denetimleri ve ramak kala bildirimleri' },
  { key: 'equipment', label: '🚜 Ekipman & İş Makinesi Takibi', desc: 'İş makinesi çalışma saati, yakıt ve arıza takibi' },
  { key: 'finance', label: '💰 Finans & Hakediş / Maliyet', desc: 'Şantiye giderleri, hakediş ve bütçe analizi' },
  { key: 'custom_rbac', label: '🔐 Özel Rol & Yetki (Custom RBAC)', desc: 'İnce ayarlı rol tanımlama ve kullanıcı yetkilendirmesi' },
];

interface BackofficeModuleProps {
  tenants: TenantCompany[];
  coupons: CouponCode[];
  plans?: SaaSPlanItem[];
  handleCreateTenant: (tenant: TenantCompany) => void;
  handleUpdateTenant?: (tenant: TenantCompany) => void;
  handleToggleTenantStatus?: (tenantId: string, isActive: boolean) => void;
  handleDeleteTenant?: (tenantId: string) => void;
  handleCreateCoupon: (coupon: CouponCode) => void;
  handleUpdateCoupon?: (coupon: CouponCode) => void;
  handleToggleCouponStatus?: (couponId: string) => void;
  handleCreatePlan?: (plan: any) => void;
  handleUpdatePlan?: (plan: any) => void;
  handleDeletePlan?: (planId: string) => void;
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  badgeCoral: string;
  badgeGreen: string;
  badgeRose: string;
}

const slugify = (text: string): string => {
  return text
    .toString()
    .trim()
    .replace(/Ğ/g, 'g').replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u').replace(/ü/g, 'u')
    .replace(/Ş/g, 's').replace(/ş/g, 's')
    .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
    .replace(/Ö/g, 'o').replace(/ö/g, 'o')
    .replace(/Ç/g, 'c').replace(/ç/g, 'c')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

export const BackofficeModule: React.FC<BackofficeModuleProps> = ({
  tenants,
  coupons,
  plans = [],
  handleCreateTenant,
  handleUpdateTenant,
  handleToggleTenantStatus,
  handleDeleteTenant,
  handleCreateCoupon,
  handleUpdateCoupon,
  handleToggleCouponStatus,
  handleCreatePlan,
  handleUpdatePlan,
  handleDeletePlan,
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
  badgeCoral,
  badgeGreen,
  badgeRose,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'tenants' | 'upgrade-requests' | 'coupons' | 'plans'>('tenants');
  const [searchQuery, setSearchQuery] = useState('');

  // Helper for admin token
  const getAdminToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken') || localStorage.getItem('token') || localStorage.getItem('erp_jwt_token');
  };

  // Upgrade Requests State
  const [upgradeRequests, setUpgradeRequests] = useState<any[]>([]);
  const [upgradeRequestsLoading, setUpgradeRequestsLoading] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);

  const loadUpgradeRequests = async () => {
    try {
      setUpgradeRequestsLoading(true);
      const token = getAdminToken();
      const res = await fetch('http://localhost:3001/api/v1/admin/upgrade-requests', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setUpgradeRequests(data);
      }
    } catch (err) {
      console.error('Failed to fetch upgrade requests:', err);
    } finally {
      setUpgradeRequestsLoading(false);
    }
  };

  useEffect(() => {
    loadUpgradeRequests();
    const interval = setInterval(() => {
      loadUpgradeRequests();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleApproveRequest = async (requestId: string) => {
    try {
      const token = getAdminToken();
      const res = await fetch(`http://localhost:3001/api/v1/admin/upgrade-requests/${requestId}/approve`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        loadUpgradeRequests();
        if (typeof window !== 'undefined') window.location.reload();
      }
    } catch (err) {
      console.error('Approve failed:', err);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      const token = getAdminToken();
      const res = await fetch(`http://localhost:3001/api/v1/admin/upgrade-requests/${requestId}/reject`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        loadUpgradeRequests();
      }
    } catch (err) {
      console.error('Reject failed:', err);
    }
  };

  // New Tenant Modal State
  const [showAddTenantModal, setShowAddTenantModal] = useState(false);
  const [newTenantData, setNewTenantData] = useState({
    name: '',
    adminName: '',
    adminEmail: '',
    password: '123456',
    plan: 'ENTERPRISE' as 'ENTERPRISE' | 'PROFESSIONAL' | 'STARTER' | 'TRIAL',
    mrr: '15000',
    durationMonths: '12',
  });

  // Edit Tenant License Modal State
  const [editingTenant, setEditingTenant] = useState<TenantCompany | null>(null);
  const [deleteConfirmTenant, setDeleteConfirmTenant] = useState<TenantCompany | null>(null);

  // New Coupon Modal State
  const [showAddCouponModal, setShowAddCouponModal] = useState(false);
  const [newCouponData, setNewCouponData] = useState({
    code: 'INSAAT2026',
    discountPercentage: '20',
    maxUsages: '50',
    expiryDate: '2026-12-31',
  });

  // Edit Coupon Modal State
  const [editingCoupon, setEditingCoupon] = useState<CouponCode | null>(null);

  // Plan Management Modal State
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [newPlanData, setNewPlanData] = useState({
    name: '',
    code: '',
    monthlyPrice: '4990',
    maxProjects: '5',
    maxUsers: '10',
    badgeTag: 'Yeni Paket',
    description: '',
    isPopular: false,
    isPublic: true,
    includedModules: ['daily_reports', 'concrete_slips', 'material_requisitions', 'inventory'],
  });
  const [editingPlan, setEditingPlan] = useState<SaaSPlanItem | null>(null);

  const submitPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlanData.name && newPlanData.code && handleCreatePlan) {
      handleCreatePlan({
        name: newPlanData.name,
        code: newPlanData.code,
        monthlyPrice: parseFloat(newPlanData.monthlyPrice) || 0,
        maxProjects: parseInt(newPlanData.maxProjects) || 1,
        maxUsers: parseInt(newPlanData.maxUsers) || 1,
        badgeTag: newPlanData.badgeTag,
        description: newPlanData.description,
        isPopular: newPlanData.isPopular,
        isPublic: newPlanData.isPublic,
        includedModules: newPlanData.includedModules,
      });

      setShowAddPlanModal(false);
      setNewPlanData({
        name: '',
        code: '',
        monthlyPrice: '4990',
        maxProjects: '5',
        maxUsers: '10',
        badgeTag: 'Yeni Paket',
        description: '',
        isPopular: false,
        isPublic: true,
        includedModules: ['daily_reports', 'concrete_slips', 'material_requisitions', 'inventory'],
      });
    }
  };

  const submitEditPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPlan && handleUpdatePlan) {
      handleUpdatePlan(editingPlan);
      setEditingPlan(null);
    }
  };

  const openEditTenantModal = (t: TenantCompany) => {
    const rawStart = t.licenseStartDate || (t as any).createdAt || new Date().toISOString();
    const startDate = typeof rawStart === 'string' && rawStart.includes('T') ? rawStart.split('T')[0] : String(rawStart);

    let endDate = t.licenseEndDate ? (typeof t.licenseEndDate === 'string' && t.licenseEndDate.includes('T') ? t.licenseEndDate.split('T')[0] : String(t.licenseEndDate)) : '';
    if (!endDate) {
      const startObj = new Date(startDate || Date.now());
      startObj.setDate(startObj.getDate() + 14);
      endDate = startObj.toISOString().split('T')[0];
    }

    setEditingTenant({
      ...t,
      name: t.name || '',
      licenseStartDate: startDate,
      licenseEndDate: endDate,
      plan: t.plan || 'TRIAL',
      mrr: t.mrr ?? 0,
      status: t.status || ((t as any).isActive !== false ? 'ACTIVE' : 'SUSPENDED'),
      maxProjectsAllowed: t.maxProjectsAllowed ?? (t.plan === 'TRIAL' ? 1 : 999),
    });
  };

  // MRR Total
  const totalMRR = tenants
    .filter((t) => t.status === 'ACTIVE' || t.status === 'EXPIRING')
    .reduce((sum, t) => sum + (t.mrr || 0), 0);

  const activeTenantsCount = tenants.filter((t) => t.status === 'ACTIVE').length;

  const submitTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTenantData.name && newTenantData.adminEmail) {
      const startDate = new Date().toISOString().split('T')[0];
      const endDateObj = new Date();
      const dur = parseFloat(newTenantData.durationMonths) || 12;

      if (dur < 1) {
        // 14 Days Trial
        endDateObj.setDate(endDateObj.getDate() + 14);
      } else {
        endDateObj.setMonth(endDateObj.getMonth() + Math.round(dur));
      }
      const endDate = endDateObj.toISOString().split('T')[0];

      const defaultMaxProjects =
        newTenantData.plan === 'STARTER' || newTenantData.plan === 'TRIAL' ? 1 : newTenantData.plan === 'PROFESSIONAL' ? 10 : 999;

      handleCreateTenant({
        id: `tenant-${Date.now()}`,
        name: newTenantData.name,
        adminName: newTenantData.adminName || 'Şirket Yöneticisi',
        adminEmail: newTenantData.adminEmail,
        plan: newTenantData.plan,
        mrr: newTenantData.plan === 'TRIAL' ? 0 : parseFloat(newTenantData.mrr) || 0,
        licenseStartDate: startDate,
        licenseEndDate: endDate,
        activeUsersCount: 1,
        activeProjectsCount: 1,
        maxProjectsAllowed: defaultMaxProjects,
        maxUsersAllowed: 50,
        status: 'ACTIVE',
      });

      setShowAddTenantModal(false);
      setNewTenantData({ name: '', adminName: '', adminEmail: '', password: '123456', plan: 'ENTERPRISE', mrr: '15000', durationMonths: '12' });
    }
  };

  const submitEditTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTenant && handleUpdateTenant) {
      handleUpdateTenant(editingTenant);
      setEditingTenant(null);
    }
  };

  const submitCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCouponData.code) {
      handleCreateCoupon({
        id: `coup-${Date.now()}`,
        code: newCouponData.code.toUpperCase(),
        discountPercentage: parseFloat(newCouponData.discountPercentage) || 20,
        maxUsages: parseInt(newCouponData.maxUsages) || 50,
        currentUsages: 0,
        expiryDate: newCouponData.expiryDate,
        isActive: true,
      });

      setShowAddCouponModal(false);
      setNewCouponData({ code: '', discountPercentage: '20', maxUsages: '50', expiryDate: '2026-12-31' });
    }
  };

  const submitEditCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCoupon && handleUpdateCoupon) {
      handleUpdateCoupon(editingCoupon);
      setEditingCoupon(null);
    }
  };

  const filteredTenants = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.adminEmail.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* HEADER */}
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <ShieldCheck className="w-5 h-5 text-rose-500" />
            <span>SaaS Platform Süper Admin & Backoffice Yönetimi</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Müşteri şirket (Tenant) lisansları, abonelik süreleri, manuel tenant ve promosyon kodları yönetimi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeSubTab === 'tenants' && (
            <button
              onClick={() => setShowAddTenantModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-rose-500/20 hover:opacity-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Manuel Tenant (Şirket) Oluştur</span>
            </button>
          )}

          {activeSubTab === 'coupons' && (
            <button
              onClick={() => setShowAddCouponModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20 hover:opacity-95 transition-all"
            >
              <Tag className="w-4 h-4" />
              <span>Yeni İndirim Kodu Ekle</span>
            </button>
          )}

          {activeSubTab === 'plans' && (
            <button
              onClick={() => setShowAddPlanModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-purple-600/20 hover:opacity-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni Abonelik Paketi Tanımla</span>
            </button>
          )}

          <span className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1.5 shadow-sm shrink-0">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Platform Süper Admin</span>
          </span>

          {/* NOTIFICATION BELL DROPDOWN */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
              className="p-2.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 transition-all relative flex items-center justify-center shadow-md"
              title="Bildirimler & Yükseltme Talepleri"
            >
              <Bell className="w-4 h-4 text-amber-400" />
              {upgradeRequests.filter((r) => r.status === 'PENDING').length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white font-black text-[10px] flex items-center justify-center animate-pulse border-2 border-slate-900 shadow-md">
                  {upgradeRequests.filter((r) => r.status === 'PENDING').length}
                </span>
              )}
            </button>

            {showNotificationDropdown && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl z-50 overflow-hidden text-left">
                <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
                  <span className="font-extrabold text-xs text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-amber-400" />
                    <span>Bildirimler & Talepler</span>
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                    {upgradeRequests.filter((r) => r.status === 'PENDING').length} Bekleyen
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                  {upgradeRequests.filter((r) => r.status === 'PENDING').length === 0 ? (
                    <div className="p-5 text-center text-xs text-slate-400">Bekleyen bildirim veya paket yükseltme talebi yok.</div>
                  ) : (
                    upgradeRequests.filter((r) => r.status === 'PENDING').map((req) => (
                      <div key={req.id} className="p-3.5 hover:bg-slate-800/50 transition-colors space-y-1.5 text-xs">
                        <div className="flex items-center justify-between font-extrabold text-white">
                          <span className="flex items-center gap-1 text-slate-200">🏢 {req.tenantName}</span>
                          <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">{req.requestedPlan}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-tight">
                          <strong>{req.requestedBy || 'Firma Admin'}</strong> paket yükseltme talebi gönderdi.
                        </p>
                        <div className="pt-1 flex items-center justify-between border-t border-slate-800/40">
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(req.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSubTab('upgrade-requests');
                              setShowNotificationDropdown(false);
                            }}
                            className="text-[11px] font-black text-amber-400 hover:text-amber-300 transition-all flex items-center gap-1"
                          >
                            <span>İncele & Onayla</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SAAS PLATFORM TOP SUMMARY CARDS */}
      <div className={`p-6 border-b grid grid-cols-2 md:grid-cols-4 gap-4 ${isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50/50 border-slate-200/80'}`}>
        <div className={`p-4 rounded-2xl border ${cardBg}`}>
          <div className="text-xs font-bold text-slate-400">Aylık Tekrarlayan Gelir (MRR)</div>
          <div className="text-2xl font-black text-emerald-500 dark:text-emerald-400 mt-1">₺{totalMRR.toLocaleString('tr-TR')}</div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-500 font-semibold mt-0.5">Abonelik Geliri</div>
        </div>

        <div className={`p-4 rounded-2xl border ${cardBg}`}>
          <div className="text-xs font-bold text-slate-400">Aktif Müşteri Şirketler (Tenants)</div>
          <div className={`text-2xl font-black mt-1 ${textTitle}`}>{activeTenantsCount} Şirket</div>
          <div className="text-[10px] text-rose-500 font-semibold mt-0.5">Kurumsal Abonelik</div>
        </div>

        <div className={`p-4 rounded-2xl border ${cardBg}`}>
          <div className="text-xs font-bold text-slate-400">Tanımlı Abonelik Paketleri</div>
          <div className="text-2xl font-black text-purple-500 dark:text-purple-400 mt-1">{plans.length} Paket</div>
          <div className="text-[10px] text-purple-600 dark:text-purple-500 font-semibold mt-0.5">Aktif SaaS Seçenekleri</div>
        </div>

        <div className={`p-4 rounded-2xl border ${cardBg}`}>
          <div className="text-xs font-bold text-slate-400">Yıllık Tekrarlayan Gelir (ARR)</div>
          <div className="text-2xl font-black text-sky-500 dark:text-sky-400 mt-1">₺{(totalMRR * 12).toLocaleString('tr-TR')}</div>
          <div className="text-[10px] text-sky-600 dark:text-sky-500 font-semibold mt-0.5">Yıllık SaaS Projeksiyonu</div>
        </div>
      </div>

      {/* NOTIFICATION BANNER FOR PENDING UPGRADE REQUESTS */}
      {upgradeRequests.filter((r) => r.status === 'PENDING').length > 0 && (
        <div className="mx-6 mt-5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold shrink-0">
              <Bell className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="font-black text-amber-400 text-sm flex items-center gap-2">
                <span>🔔 {upgradeRequests.filter((r) => r.status === 'PENDING').length} Adet Yeni Paket Yükseltme Talebi Var!</span>
              </h4>
              <p className="text-slate-300 text-[11px] mt-0.5">
                Müşteri şirketler abonelik paketlerini yükseltmek için talep gönderdi. İncelemek ve tek tıkla onaylamak için tıklayın.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveSubTab('upgrade-requests')}
            className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs hover:bg-amber-400 transition-all shrink-0 shadow-md shadow-amber-500/20 flex items-center gap-1.5"
          >
            <span>Talepleri İncele & Onayla</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SUB TABS */}
      <div className={`p-3 border-b flex items-center gap-2 overflow-x-auto ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
        <button
          type="button"
          onClick={() => setActiveSubTab('tenants')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'tenants'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Müşteri Şirketler ({tenants.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('upgrade-requests')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap relative ${
            activeSubTab === 'upgrade-requests'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Yükseltme Talepleri</span>
          {upgradeRequests.filter((r) => r.status === 'PENDING').length > 0 ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-slate-950 shadow-sm animate-pulse">
              {upgradeRequests.filter((r) => r.status === 'PENDING').length} Yeni
            </span>
          ) : (
            <span className="text-[11px] opacity-70">({upgradeRequests.length})</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('plans')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'plans'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <Gift className="w-4 h-4" />
          <span>Abonelik Paketleri ({plans.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('coupons')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'coupons'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>İndirim Kodları ({coupons.length})</span>
        </button>
      </div>

      {/* SUB TAB 1: TENANTS LIST */}
      {activeSubTab === 'tenants' && (
        <>
          <div className={`p-4 border-b flex items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
            <div className="relative w-full max-w-md">
              <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Şirket adı veya yetkili e-posta ile canlı ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                  <th className="p-4">Müşteri Şirket (Tenant)</th>
                  <th className="p-4">Subdomain & DB</th>
                  <th className="p-4">Yetkili Admin</th>
                  <th className="p-4">Abonelik Paketi</th>
                  <th className="p-4">Aylık Ücret (MRR)</th>
                  <th className="p-4">Lisans Başlangıç / Bitiş</th>
                  <th className="p-4">Kullanıcı & Şantiye</th>
                  <th className="p-4 whitespace-nowrap">Durum</th>
                  <th className="p-4 text-right whitespace-nowrap">İşlemler</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
                {filteredTenants.map((tenant) => (
                  <tr key={tenant.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className={`p-4 font-extrabold flex items-center gap-2 ${textTitle}`}>
                      <Building className="w-4 h-4 text-[#f06e5b]" />
                      <span>{tenant.name}</span>
                    </td>
                    <td className="p-4">
                      {(() => {
                        const cleanSlug = slugify(tenant.subdomain ? tenant.subdomain.replace('.erp.com', '') : tenant.name);
                        return (
                          <>
                            <div className="font-mono text-[11px] font-bold text-sky-500 hover:underline cursor-pointer">
                              🌐 {tenant.subdomain || `${cleanSlug}.erp.com`}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                              🗄️ {tenant.dbName || `construction_erp_tenant_${cleanSlug.replace(/[^a-z0-9]/g, '_')}`}
                            </div>
                          </>
                        );
                      })()}
                    </td>
                    <td className="p-4">
                      <div className={`font-bold ${textTitle}`}>{tenant.adminName || tenant.name || 'Firma Yöneticisi'}</div>
                      <div className={`text-[11px] ${textSub}`}>{tenant.adminEmail || (tenant as any).email || 'admin@firma.com'}</div>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap inline-flex items-center gap-1.5 border shadow-xs ${
                          tenant.plan === 'ENTERPRISE'
                            ? isDarkMode ? 'bg-rose-500/10 text-[#f06e5b] border-rose-500/30' : 'bg-rose-100 text-rose-800 border-rose-300'
                            : tenant.plan === 'PROFESSIONAL'
                            ? isDarkMode ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' : 'bg-sky-100 text-sky-800 border-sky-300'
                            : tenant.plan === 'TRIAL'
                            ? isDarkMode ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' : 'bg-purple-100 text-purple-800 border-purple-300'
                            : isDarkMode ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-200 text-slate-900 border-slate-300'
                        }`}
                      >
                        {tenant.plan === 'ENTERPRISE'
                          ? '🏢 Enterprise'
                          : tenant.plan === 'PROFESSIONAL'
                          ? '⚡ Professional'
                          : tenant.plan === 'TRIAL'
                          ? '🧪 Deneme Sürümü'
                          : '📦 Starter'}
                      </span>
                    </td>
                    <td className="p-4 font-black text-emerald-600 dark:text-emerald-400 text-sm whitespace-nowrap">
                      ₺{(tenant.mrr || 0).toLocaleString('tr-TR')}/ay
                    </td>
                    <td className={`p-4 font-medium ${textSub} whitespace-nowrap`}>
                      <div className="flex items-center gap-1 text-[11px]">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-mono">{tenant.licenseStartDate || '2026-01-01'} — {tenant.licenseEndDate || '2026-12-31'}</span>
                      </div>
                    </td>
                    <td className={`p-4 font-semibold ${textSub} whitespace-nowrap`}>
                      👥 {tenant.activeUsersCount ?? (tenant as any).usersCount ?? 1} Kullanıcı • 🏗️ {tenant.activeProjectsCount ?? (tenant as any).projectsCount ?? 1}/{tenant.maxProjectsAllowed ?? (tenant.plan === 'STARTER' || tenant.plan === 'TRIAL' ? 1 : tenant.plan === 'PROFESSIONAL' ? 10 : 'Sınırsız')} Şantiye
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {tenant.status === 'ACTIVE' || tenant.status === undefined || (tenant as any).isActive !== false ? (
                        <span className="px-3 py-1 rounded-full text-[11px] font-black whitespace-nowrap inline-flex items-center gap-1.5 border bg-emerald-500/15 text-emerald-400 border-emerald-500/30">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          <span>Aktif Abonelik</span>
                        </span>
                      ) : tenant.status === 'EXPIRING' ? (
                        <span className="px-3 py-1 rounded-full text-[11px] font-black whitespace-nowrap inline-flex items-center gap-1.5 border bg-amber-500/15 text-amber-400 border-amber-500/30">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          <span>Yenileme Bekliyor</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-[11px] font-black whitespace-nowrap inline-flex items-center gap-1.5 border bg-rose-500/15 text-rose-400 border-rose-500/30">
                          <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                          <span>Pasif / Donduruldu</span>
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditTenantModal(tenant)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 transition-all ${
                            isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                          }`}
                          title="Lisans ve Abonelik Düzenle"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Düzenle</span>
                        </button>

                        {tenant.subdomain !== 'admin.constructerp.com' && tenant.id !== 'root-admin-tenant' && (
                          <>
                            {tenant.status === 'ACTIVE' || (tenant as any).isActive !== false ? (
                              <button
                                onClick={() => handleToggleTenantStatus && handleToggleTenantStatus(tenant.id, false)}
                                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 transition-all ${
                                  isDarkMode ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20' : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                                }`}
                                title="Tenant Hesabını Pasifleştir / Dondur"
                              >
                                <Power className="w-3.5 h-3.5" />
                                <span>Pasifleştir</span>
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleToggleTenantStatus && handleToggleTenantStatus(tenant.id, true)}
                                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 transition-all ${
                                    isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20' : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                                  }`}
                                  title="Tenant Hesabını Tekrar Aktifleştir"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Aktifleştir</span>
                                </button>

                                <button
                                  onClick={() => setDeleteConfirmTenant(tenant)}
                                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 transition-all bg-rose-500/10 border-rose-500/30 text-rose-500 hover:bg-rose-500/20 dark:bg-rose-500/20 dark:border-rose-500/40 dark:text-rose-400"
                                  title="Pasif Tenant Hesabını Kalıcı Olarak Sil"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Sil</span>
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* SUB TAB: UPGRADE REQUESTS */}
      {activeSubTab === 'upgrade-requests' && (
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Bell className="w-5 h-5 text-amber-400" />
                <span>Paket Yükseltme & Lisans Değişiklik Talepleri</span>
              </h3>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                Müşteri şirket yöneticilerinin paketlerini yükseltmek için gönderdikleri talepler.
              </p>
            </div>

            <button
              type="button"
              onClick={loadUpgradeRequests}
              className="px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:bg-slate-800 transition-all text-slate-300"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Listeyi Yenile</span>
            </button>
          </div>

          {upgradeRequests.length === 0 ? (
            <div className="p-12 text-center border rounded-2xl bg-slate-900/20 text-slate-400 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto opacity-70" />
              <p className="font-bold text-sm text-slate-300">Henüz Bekleyen Paket Yükseltme Talebi Bulunmuyor</p>
              <p className="text-xs text-slate-400">Müşteriler paket yükseltme butonuna tıkladığında tüm talepler bu ekrana ve admin bildirimlerine düşecektir.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border rounded-2xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                    <th className="p-4">Müşteri Şirket</th>
                    <th className="p-4">İstenen Paket</th>
                    <th className="p-4">Talep Eden Admin</th>
                    <th className="p-4">İletişim E-Posta</th>
                    <th className="p-4">Talep Tarihi</th>
                    <th className="p-4 whitespace-nowrap">Durum</th>
                    <th className="p-4 text-right whitespace-nowrap">İşlem / Aksiyon</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
                  {upgradeRequests.map((req) => (
                    <tr key={req.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                      <td className={`p-4 font-extrabold ${textTitle}`}>
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-[#f06e5b]" />
                          <span>{req.tenantName}</span>
                        </div>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <span className="px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/40 shadow-xs">
                          🚀 {req.requestedPlan} Paketi
                        </span>
                      </td>

                      <td className={`p-4 font-semibold ${textTitle}`}>
                        {req.requestedBy || 'Firma Yöneticisi'}
                      </td>

                      <td className={`p-4 font-mono text-[11px] ${textSub}`}>
                        {req.contactEmail || 'admin@firma.com'}
                      </td>

                      <td className={`p-4 font-mono text-[11px] ${textSub}`}>
                        {new Date(req.createdAt).toLocaleString('tr-TR')}
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        {req.status === 'PENDING' ? (
                          <span className="px-3 py-1 rounded-full text-[11px] font-black bg-amber-500/15 text-amber-400 border border-amber-500/30 inline-flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                            <span>Bekliyor</span>
                          </span>
                        ) : req.status === 'APPROVED' ? (
                          <span className="px-3 py-1 rounded-full text-[11px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Onaylandı & Yükseltildi</span>
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-[11px] font-black bg-rose-500/15 text-rose-400 border border-rose-500/30 inline-flex items-center gap-1.5">
                            <X className="w-3.5 h-3.5 text-rose-400" />
                            <span>Reddedildi</span>
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-right whitespace-nowrap">
                        {req.status === 'PENDING' && (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleApproveRequest(req.id)}
                              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold text-xs hover:opacity-90 transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Paketi Yükselt & Onayla</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRejectRequest(req.id)}
                              className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-rose-400 font-bold text-xs hover:bg-slate-700 transition-all flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reddet</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUB TAB 2: COUPON CODES LIST */}
      {activeSubTab === 'coupons' && (
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coupons.map((coupon) => (
              <div key={coupon.id} className={`p-5 rounded-2xl border space-y-3 ${isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-base text-emerald-500 dark:text-emerald-400 tracking-wider flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-emerald-500" />
                    <span>{coupon.code}</span>
                  </span>

                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    %{coupon.discountPercentage} İndirim
                  </span>
                </div>

                <div className={`space-y-1 text-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-700 font-medium'}`}>
                  <div>Kullanım: <strong className={textTitle}>{coupon.currentUsages}</strong> / {coupon.maxUsages} İndirim Hakkı</div>
                  <div>Son Kullanma Tarihi: <strong className={`font-mono ${textTitle}`}>{coupon.expiryDate}</strong></div>
                </div>

                <div className={`pt-3 border-t flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  {coupon.isActive ? (
                    <span className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Aktif Kupon
                    </span>
                  ) : (
                    <span className="text-[11px] font-extrabold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Sonlandırıldı / Pasif
                    </span>
                  )}

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setEditingCoupon({ ...coupon })}
                      className={`p-1.5 rounded-xl border text-xs font-bold transition-all ${
                        isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                      title="Kuponu Düzenle"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleToggleCouponStatus && handleToggleCouponStatus(coupon.id)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 ${
                        coupon.isActive
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/30'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30'
                      }`}
                      title={coupon.isActive ? 'Kuponu Derhal Sonlandır' : 'Kuponu Tekrar Aktifleştir'}
                    >
                      <Power className="w-3 h-3" />
                      <span>{coupon.isActive ? 'Bitir' : 'Aktifleştir'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB TAB 3: SAAS SUBSCRIPTION PLANS MANAGEMENT */}
      {activeSubTab === 'plans' && (
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className={`font-extrabold text-sm ${textTitle}`}>
                Dinamik SaaS Abonelik Paketleri ve Modül Yetkileri
              </h4>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                Burada tanımlanan paketler, tüm müşteri şirketler tarafından Ayarlar panelinde anında görüntülenebilir ve yükseltilebilir.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`p-6 rounded-3xl border flex flex-col justify-between relative transition-all ${
                  plan.isPopular
                    ? isDarkMode
                      ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-rose-950/20 border-rose-500/50 shadow-xl shadow-rose-500/10'
                      : 'bg-white border-rose-400 shadow-lg shadow-rose-500/10'
                    : isDarkMode
                    ? 'bg-slate-950/70 border-slate-800'
                    : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                {plan.badgeTag && (
                  <span className="absolute -top-3 right-6 px-3 py-1 rounded-full text-[10px] font-black bg-rose-500 text-white shadow-md shadow-rose-500/30 uppercase tracking-wider">
                    {plan.badgeTag}
                  </span>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className={`font-black text-lg ${textTitle}`}>{plan.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                          KOD: {plan.code}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black border ${
                          plan.isPublic !== false
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        }`}>
                          {plan.isPublic !== false ? '🌐 Genel (Sitede Görünür)' : '🔒 Özel (Sitede Gizli)'}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xl font-black text-emerald-500 dark:text-emerald-400">
                        ₺{(plan.monthlyPrice || 0).toLocaleString('tr-TR')}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400">/ ay</div>
                    </div>
                  </div>

                  <p className={`text-xs leading-relaxed ${textSub}`}>
                    {plan.description || 'SaaS platform paketi'}
                  </p>

                  <div className={`p-3 rounded-2xl border text-xs font-semibold space-y-1.5 ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center justify-between">
                      <span className={textSub}>🏗️ Maksimum Şantiye:</span>
                      <strong className={`font-bold ${textTitle}`}>
                        {plan.maxProjects >= 999 ? 'Sınırsız Şantiye' : `${plan.maxProjects} Şantiye`}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={textSub}>👥 Maksimum Kullanıcı:</span>
                      <strong className={`font-bold ${textTitle}`}>
                        {plan.maxUsers >= 999 ? 'Sınırsız Kullanıcı' : `${plan.maxUsers} Kullanıcı`}
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <label className={`block text-[11px] font-extrabold ${textSub}`}>Erişilebilir Sistem Modülleri:</label>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABLE_MODULES.map((mod) => {
                        const isIncluded = (plan.includedModules || []).includes(mod.key);
                        return (
                          <span
                            key={mod.key}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-all ${
                              isIncluded
                                ? isDarkMode
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : isDarkMode
                                ? 'bg-slate-900 text-slate-600 border-slate-800 line-through opacity-50'
                                : 'bg-slate-100 text-slate-400 border-slate-200 line-through opacity-50'
                            }`}
                            title={mod.desc}
                          >
                            {mod.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className={`pt-4 mt-4 border-t flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <button
                    onClick={() => setEditingPlan({ ...plan })}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1 ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Paketi Düzenle</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {handleDeletePlan && (
                      <button
                        onClick={() => handleDeletePlan(plan.id)}
                        className="p-1.5 rounded-xl border text-xs font-bold text-rose-500 border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20"
                        title="Paketi Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: MANUEL TENANT OLUŞTUR */}
      {showAddTenantModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Building className="w-5 h-5 text-[#f06e5b]" />
                <span>Manuel Müşteri Şirket (Tenant) Kaydı</span>
              </h3>
              <button onClick={() => setShowAddTenantModal(false)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitTenant} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 ${textSub}`}>Şirket / Firma Ticari Unvanı</label>
                <input
                  type="text"
                  required
                  placeholder="ör: Yılmaz İnşaat & Taahhüt Ltd. Şti."
                  value={newTenantData.name}
                  onChange={(e) => setNewTenantData({ ...newTenantData, name: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`block mb-1 ${textSub}`}>Yetkili Ad Soyad</label>
                  <input
                    type="text"
                    required
                    placeholder="ör: Selim Yılmaz"
                    value={newTenantData.adminName}
                    onChange={(e) => setNewTenantData({ ...newTenantData, adminName: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 ${textSub}`}>Yetkili Admin E-Posta</label>
                  <input
                    type="email"
                    required
                    placeholder="selim@yilmazinsaat.com"
                    value={newTenantData.adminEmail}
                    onChange={(e) => setNewTenantData({ ...newTenantData, adminEmail: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 ${textSub}`}>Şifre (Varsayılan)</label>
                  <input
                    type="text"
                    required
                    placeholder="123456"
                    value={newTenantData.password}
                    onChange={(e) => setNewTenantData({ ...newTenantData, password: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 font-mono border focus:outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`block mb-1 ${textSub}`}>Paket Seçimi</label>
                  <select
                    value={newTenantData.plan}
                    onChange={(e: any) => {
                      const selectedPlan = e.target.value;
                      setNewTenantData({
                        ...newTenantData,
                        plan: selectedPlan,
                        mrr: selectedPlan === 'TRIAL' ? '0' : newTenantData.mrr,
                        durationMonths: selectedPlan === 'TRIAL' ? '0.5' : newTenantData.durationMonths,
                      });
                    }}
                    className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
                  >
                    <option value="ENTERPRISE">🏢 Enterprise</option>
                    <option value="PROFESSIONAL">⚡ Pro</option>
                    <option value="STARTER">📦 Starter</option>
                    <option value="TRIAL">🧪 Deneme Sürümü</option>
                  </select>
                </div>

                <div>
                  <label className={`block mb-1 ${textSub}`}>Aylık Ücret (MRR TL)</label>
                  <input
                    type="number"
                    disabled={newTenantData.plan === 'TRIAL'}
                    value={newTenantData.mrr}
                    onChange={(e) => setNewTenantData({ ...newTenantData, mrr: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 ${textSub}`}>Lisans Süresi</label>
                  <select
                    value={newTenantData.durationMonths}
                    onChange={(e) => setNewTenantData({ ...newTenantData, durationMonths: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
                  >
                    <option value="0.5">14 Gün (Deneme)</option>
                    <option value="1">1 Ay</option>
                    <option value="3">3 Ay</option>
                    <option value="6">6 Ay</option>
                    <option value="12">12 Ay (Yıllık)</option>
                    <option value="24">24 Ay (2 Yıllık)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setShowAddTenantModal(false)}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white rounded-xl shadow-md shadow-rose-500/20"
                >
                  Tenant Hesabı Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LİSANS VE TENANT DÜZENLE */}
      {editingTenant && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Edit className="w-5 h-5 text-amber-500" />
                <span>Müşteri Şirket & Lisans Süresini Düzenle</span>
              </h3>
              <button onClick={() => setEditingTenant(null)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitEditTenant} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 ${textSub}`}>Şirket Unvanı</label>
                <input
                  type="text"
                  required
                  value={editingTenant.name}
                  onChange={(e) => setEditingTenant({ ...editingTenant, name: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 ${textSub}`}>Lisans Başlangıç Tarihi</label>
                  <input
                    type="date"
                    required
                    value={editingTenant.licenseStartDate}
                    onChange={(e) => setEditingTenant({ ...editingTenant, licenseStartDate: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 font-mono border focus:outline-none ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 ${textSub}`}>Lisans Bitiş Tarihi</label>
                  <input
                    type="date"
                    required
                    value={editingTenant.licenseEndDate}
                    onChange={(e) => setEditingTenant({ ...editingTenant, licenseEndDate: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 font-mono border focus:outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`block mb-1 ${textSub}`}>Paket Seçimi</label>
                  <select
                    value={editingTenant.plan}
                    onChange={(e: any) => {
                      const p = e.target.value;
                      const defaultMaxP = p === 'STARTER' || p === 'TRIAL' ? 1 : p === 'PROFESSIONAL' ? 10 : 999;
                      setEditingTenant({ ...editingTenant, plan: p, maxProjectsAllowed: defaultMaxP });
                    }}
                    className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
                  >
                    <option value="ENTERPRISE">🏢 Enterprise</option>
                    <option value="PROFESSIONAL">⚡ Pro</option>
                    <option value="STARTER">📦 Starter</option>
                    <option value="TRIAL">🧪 Deneme</option>
                  </select>
                </div>

                <div>
                  <label className={`block mb-1 ${textSub}`}>Aylık Ücret (MRR TL)</label>
                  <input
                    type="number"
                    value={editingTenant.mrr}
                    onChange={(e) => setEditingTenant({ ...editingTenant, mrr: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 ${textSub}`}>Abonelik Durumu</label>
                  <select
                    value={editingTenant.status}
                    onChange={(e: any) => setEditingTenant({ ...editingTenant, status: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2.5 border focus:outline-none ${inputBg}`}
                  >
                    <option value="ACTIVE">🟢 Aktif (Lisans Açık)</option>
                    <option value="PAST_DUE">⚠️ Past Due (7 Gün Tolerans)</option>
                    <option value="SUSPENDED">🔴 Donduruldu / Bloke</option>
                    <option value="CANCELLED">⚪ İptal Edildi</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-400">🎁 Admin Özel Yetkisi: Ödemesiz Manuel Lisans Uzatma</span>
                <button
                  type="button"
                  onClick={() => {
                    const oneYearLater = new Date();
                    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
                    const formatted = oneYearLater.toISOString().split('T')[0];
                    setEditingTenant({
                      ...editingTenant,
                      licenseEndDate: formatted,
                      nextBillingDate: formatted,
                      status: 'ACTIVE',
                    });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-extrabold text-[11px] hover:bg-amber-400 transition-all shadow"
                >
                  +1 Yıl Ücretsiz Uzat & Aktif Et
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 items-end">
                <div className="flex flex-col justify-end">
                  <label className={`block mb-1 ${textSub}`}>İzin Verilen Şantiye Limiti</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingTenant.maxProjectsAllowed ?? (editingTenant.plan === 'STARTER' || editingTenant.plan === 'TRIAL' ? 1 : editingTenant.plan === 'PROFESSIONAL' ? 10 : 999)}
                    onChange={(e) => setEditingTenant({ ...editingTenant, maxProjectsAllowed: parseInt(e.target.value) || 1 })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <label className={`block mb-1 ${textSub}`}>Firma Subdomain Adresi</label>
                  <input
                    type="text"
                    value={editingTenant.subdomain || ''}
                    onChange={(e) => setEditingTenant({ ...editingTenant, subdomain: e.target.value })}
                    placeholder="ornek-yapi.erp.com"
                    className={`w-full rounded-xl px-3.5 py-2.5 font-mono text-xs border focus:outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setEditingTenant(null)}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-xl shadow-md shadow-amber-500/20"
                >
                  Lisansı Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: YENİ İNDİRİM KODU EKLE */}
      {showAddCouponModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Tag className="w-5 h-5 text-emerald-400" />
                <span>Yeni İndirim & Promosyon Kodu Tanımla</span>
              </h3>
              <button onClick={() => setShowAddCouponModal(false)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitCoupon} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 ${textSub}`}>Kupon / Promosyon Kodu</label>
                <input
                  type="text"
                  required
                  placeholder="ör: INSAAT2026"
                  value={newCouponData.code}
                  onChange={(e) => setNewCouponData({ ...newCouponData, code: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 font-mono uppercase font-bold border focus:outline-none ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 ${textSub}`}>İndirim Oranı (%)</label>
                  <input
                    type="number"
                    required
                    placeholder="20"
                    value={newCouponData.discountPercentage}
                    onChange={(e) => setNewCouponData({ ...newCouponData, discountPercentage: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 ${textSub}`}>Maks. Kullanım Limiti</label>
                  <input
                    type="number"
                    required
                    placeholder="50"
                    value={newCouponData.maxUsages}
                    onChange={(e) => setNewCouponData({ ...newCouponData, maxUsages: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 ${textSub}`}>Son Geçerlilik Tarihi</label>
                <input
                  type="date"
                  required
                  value={newCouponData.expiryDate}
                  onChange={(e) => setNewCouponData({ ...newCouponData, expiryDate: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setShowAddCouponModal(false)}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Kuponu Tanımla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: İNDİRİM KODUNU DÜZENLE */}
      {editingCoupon && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Edit className="w-5 h-5 text-emerald-500" />
                <span>Promosyon Kodunu Düzenle</span>
              </h3>
              <button onClick={() => setEditingCoupon(null)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitEditCoupon} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 ${textSub}`}>Kupon / Promosyon Kodu</label>
                <input
                  type="text"
                  required
                  value={editingCoupon.code}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })}
                  className={`w-full rounded-xl px-3.5 py-2.5 font-mono uppercase font-bold border focus:outline-none ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 ${textSub}`}>İndirim Oranı (%)</label>
                  <input
                    type="number"
                    required
                    value={editingCoupon.discountPercentage}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, discountPercentage: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 ${textSub}`}>Maks. Kullanım Limiti</label>
                  <input
                    type="number"
                    required
                    value={editingCoupon.maxUsages}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, maxUsages: parseInt(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 ${textSub}`}>Son Geçerlilik Tarihi</label>
                <input
                  type="date"
                  required
                  value={editingCoupon.expiryDate}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, expiryDate: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 font-mono border focus:outline-none ${inputBg}`}
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setEditingCoupon(null)}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Kuponu Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TENANT SILME ONAY MODALI */}
      {deleteConfirmTenant && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className="p-6 space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8" />
              </div>

              <div>
                <h3 className={`font-extrabold text-lg ${textTitle}`}>
                  Müşteri Şirketi Kalıcı Olarak Sil?
                </h3>
                <p className={`mt-2 text-xs leading-relaxed ${textSub}`}>
                  <strong className="text-rose-500 dark:text-rose-400 font-bold">{deleteConfirmTenant.name}</strong> şirketini ve bu şirkete ait:
                </p>
                <div className={`mt-3 p-3 rounded-2xl border text-left text-xs font-mono space-y-1 ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                  <div>🌐 <strong>Subdomain:</strong> {deleteConfirmTenant.subdomain || `${slugify(deleteConfirmTenant.name)}.constructerp.com`}</div>
                  <div>🗄️ <strong>Veritabanı:</strong> {deleteConfirmTenant.dbName || `construction_erp_tenant_${slugify(deleteConfirmTenant.name).replace(/[^a-z0-9]/g, '_')}`}</div>
                  <div>👥 <strong>Kullanıcılar & Şantiyeler:</strong> Tüm kullanıcı hesapları ve veriler</div>
                </div>
                <p className="mt-3 text-[11px] font-extrabold text-rose-500 dark:text-rose-400">
                  ⚠️ Bu işlem geri alınamaz! Veritabanı ve tüm kayıtlar PostgreSQL sunucusundan tamamen silinecektir.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmTenant(null)}
                  className={`px-4 py-2.5 rounded-xl font-bold border transition-all text-xs ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (handleDeleteTenant && deleteConfirmTenant) {
                      handleDeleteTenant(deleteConfirmTenant.id);
                    }
                    setDeleteConfirmTenant(null);
                  }}
                  className="px-5 py-2.5 rounded-xl font-extrabold text-xs bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Evet, Tüm Verileri Sil</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* MODAL: YENİ ABONELİK PAKETİ OLUŞTUR */}
      {showAddPlanModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className={`rounded-3xl border w-full max-w-xl overflow-hidden shadow-2xl ${cardBg} my-8`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Gift className="w-5 h-5 text-rose-500" />
                <span>Yeni SaaS Abonelik Paketi Tanımla</span>
              </h3>
              <button onClick={() => setShowAddPlanModal(false)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitPlan} className="p-6 space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="h-6 flex items-center mb-1">
                    <label className={`block ${textSub}`}>Paket Ticari Adı *</label>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="ör: Pro Plus, Enterprise Max"
                    value={newPlanData.name}
                    onChange={(e) => setNewPlanData({ ...newPlanData, name: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <div className="h-6 flex items-center mb-1">
                    <label className={`block ${textSub}`}>Paket Sistem Kodu (Benzersiz) *</label>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="ör: PRO_PLUS"
                    value={newPlanData.code}
                    onChange={(e) => setNewPlanData({ ...newPlanData, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '_') })}
                    className={`w-full h-10 rounded-xl px-3.5 font-mono uppercase border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <div className="h-7 flex items-end mb-1">
                    <label className={`block ${textSub}`}>Aylık Ücret (TL/Ay) *</label>
                  </div>
                  <input
                    type="number"
                    required
                    value={newPlanData.monthlyPrice}
                    onChange={(e) => setNewPlanData({ ...newPlanData, monthlyPrice: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <div className="h-7 flex items-end mb-1">
                    <label className={`block ${textSub}`}>Maks. Şantiye <span className="text-[10px] font-normal opacity-75">(999=Sınırsız)</span> *</label>
                  </div>
                  <input
                    type="number"
                    required
                    value={newPlanData.maxProjects}
                    onChange={(e) => setNewPlanData({ ...newPlanData, maxProjects: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <div className="h-7 flex items-end mb-1">
                    <label className={`block ${textSub}`}>Maks. Kullanıcı <span className="text-[10px] font-normal opacity-75">(999=Sınırsız)</span> *</label>
                  </div>
                  <input
                    type="number"
                    required
                    value={newPlanData.maxUsers}
                    onChange={(e) => setNewPlanData({ ...newPlanData, maxUsers: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="h-6 flex items-center mb-1">
                    <label className={`block ${textSub}`}>Rozet / Etiket Metni</label>
                  </div>
                  <input
                    type="text"
                    placeholder="ör: Önerilen, Popüler"
                    value={newPlanData.badgeTag}
                    onChange={(e) => setNewPlanData({ ...newPlanData, badgeTag: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <div className="h-6 flex items-center mb-1">
                    <label className={`block ${textSub}`}>Paket Açıklaması</label>
                  </div>
                  <input
                    type="text"
                    placeholder="ör: Orta boy taahhüt firmaları için"
                    value={newPlanData.description}
                    onChange={(e) => setNewPlanData({ ...newPlanData, description: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
              </div>

              {/* SİTEDE GÖRÜNME / GİZLİ MÜŞTERİ PAKETİ SEÇENEĞİ */}
              <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                newPlanData.isPublic !== false
                  ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200')
                  : (isDarkMode ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200')
              }`}>
                <div>
                  <div className={`font-extrabold text-xs flex items-center gap-1.5 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    {newPlanData.isPublic !== false ? '🌐 Genel Paket (Sitede/Landing Page\'de Görünür)' : '🔒 Özel / Gizli Paket (Sitede Gizli, Sadece Admin Panelde)'}
                  </div>
                  <p className={`text-[11px] font-semibold mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {newPlanData.isPublic !== false
                      ? 'Bu paket ana sayfadaki Fiyatlandırma sayfasında tüm ziyaretçilere açıkça gösterilir.'
                      : 'Sitede GİZLİ kalır. Sadece Admin Panelde görünür ve özel müşterilere atanabilir.'}
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={newPlanData.isPublic !== false}
                    onChange={(e) => setNewPlanData({ ...newPlanData, isPublic: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              <div className="space-y-2 pt-1">
                <label className={`block text-xs font-extrabold ${textTitle}`}>Pakete Dahil Edilecek Modüller:</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {AVAILABLE_MODULES.map((mod) => {
                    const isChecked = newPlanData.includedModules.includes(mod.key);
                    return (
                      <label
                        key={mod.key}
                        className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all min-h-[44px] ${
                          isChecked
                            ? isDarkMode
                              ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                              : 'bg-rose-50 border-rose-300 text-rose-900 font-bold'
                            : isDarkMode
                            ? 'bg-slate-900/60 border-slate-800 text-slate-400'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewPlanData({ ...newPlanData, includedModules: [...newPlanData.includedModules, mod.key] });
                            } else {
                              setNewPlanData({ ...newPlanData, includedModules: newPlanData.includedModules.filter((k) => k !== mod.key) });
                            }
                          }}
                          className="w-4 h-4 accent-rose-500 rounded shrink-0 cursor-pointer"
                        />
                        <span className="text-xs font-bold leading-snug">{mod.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setShowAddPlanModal(false)}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-rose-600 to-[#f06e5b] text-white rounded-xl shadow-md shadow-rose-500/20 hover:brightness-110 transition-all"
                >
                  Paketi Kaydet & Yayınla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PAKETİ DÜZENLE */}
      {editingPlan && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className={`rounded-3xl border w-full max-w-xl overflow-hidden shadow-2xl ${cardBg} my-8`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Edit className="w-5 h-5 text-amber-500" />
                <span>Abonelik Paketini Düzenle: {editingPlan.name}</span>
              </h3>
              <button onClick={() => setEditingPlan(null)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitEditPlan} className="p-6 space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="h-6 flex items-center mb-1">
                    <label className={`block ${textSub}`}>Paket Ticari Adı *</label>
                  </div>
                  <input
                    type="text"
                    required
                    value={editingPlan.name}
                    onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <div className="h-6 flex items-center mb-1">
                    <label className={`block ${textSub}`}>Paket Sistem Kodu *</label>
                  </div>
                  <input
                    type="text"
                    required
                    value={editingPlan.code}
                    onChange={(e) => setEditingPlan({ ...editingPlan, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '_') })}
                    className={`w-full h-10 rounded-xl px-3.5 font-mono uppercase border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <div className="h-7 flex items-end mb-1">
                    <label className={`block ${textSub}`}>Aylık Ücret (TL/Ay) *</label>
                  </div>
                  <input
                    type="number"
                    required
                    value={editingPlan.monthlyPrice}
                    onChange={(e) => setEditingPlan({ ...editingPlan, monthlyPrice: parseFloat(e.target.value) || 0 })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <div className="h-7 flex items-end mb-1">
                    <label className={`block ${textSub}`}>Maks. Şantiye <span className="text-[10px] font-normal opacity-75">(999=Sınırsız)</span> *</label>
                  </div>
                  <input
                    type="number"
                    required
                    value={editingPlan.maxProjects}
                    onChange={(e) => setEditingPlan({ ...editingPlan, maxProjects: parseInt(e.target.value) || 1 })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <div className="h-7 flex items-end mb-1">
                    <label className={`block ${textSub}`}>Maks. Kullanıcı <span className="text-[10px] font-normal opacity-75">(999=Sınırsız)</span> *</label>
                  </div>
                  <input
                    type="number"
                    required
                    value={editingPlan.maxUsers}
                    onChange={(e) => setEditingPlan({ ...editingPlan, maxUsers: parseInt(e.target.value) || 1 })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="h-6 flex items-center mb-1">
                    <label className={`block ${textSub}`}>Rozet / Etiket Metni</label>
                  </div>
                  <input
                    type="text"
                    value={editingPlan.badgeTag || ''}
                    onChange={(e) => setEditingPlan({ ...editingPlan, badgeTag: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <div className="h-6 flex items-center mb-1">
                    <label className={`block ${textSub}`}>Paket Açıklaması</label>
                  </div>
                  <input
                    type="text"
                    value={editingPlan.description || ''}
                    onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })}
                    className={`w-full h-10 rounded-xl px-3.5 border focus:outline-none font-bold ${inputBg}`}
                  />
                </div>
              </div>

              {/* SİTEDE GÖRÜNME / GİZLİ MÜŞTERİ PAKETİ SEÇENEĞİ */}
              <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                editingPlan.isPublic !== false
                  ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200')
                  : (isDarkMode ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200')
              }`}>
                <div>
                  <div className={`font-extrabold text-xs flex items-center gap-1.5 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    {editingPlan.isPublic !== false ? '🌐 Genel Paket (Sitede/Landing Page\'de Görünür)' : '🔒 Özel / Gizli Paket (Sitede Gizli, Sadece Admin Panelde)'}
                  </div>
                  <p className={`text-[11px] font-semibold mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {editingPlan.isPublic !== false
                      ? 'Bu paket ana sayfadaki Fiyatlandırma sayfasında tüm ziyaretçilere açıkça gösterilir.'
                      : 'Sitede GİZLİ kalır. Sadece Admin Panelde görünür ve özel müşterilere atanabilir.'}
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={editingPlan.isPublic !== false}
                    onChange={(e) => setEditingPlan({ ...editingPlan, isPublic: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              <div className="space-y-2 pt-1">
                <label className={`block text-xs font-extrabold ${textTitle}`}>Pakete Dahil Edilecek Modüller:</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {AVAILABLE_MODULES.map((mod) => {
                    const isChecked = (editingPlan.includedModules || []).includes(mod.key);
                    return (
                      <label
                        key={mod.key}
                        className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all min-h-[44px] ${
                          isChecked
                            ? isDarkMode
                              ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                              : 'bg-rose-50 border-rose-300 text-rose-900 font-bold'
                            : isDarkMode
                            ? 'bg-slate-900/60 border-slate-800 text-slate-400'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const currentMods = editingPlan.includedModules || [];
                            if (e.target.checked) {
                              setEditingPlan({ ...editingPlan, includedModules: [...currentMods, mod.key] });
                            } else {
                              setEditingPlan({ ...editingPlan, includedModules: currentMods.filter((k) => k !== mod.key) });
                            }
                          }}
                          className="w-4 h-4 accent-rose-500 rounded shrink-0 cursor-pointer"
                        />
                        <span className="text-xs font-bold leading-snug">{mod.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-xl shadow-md hover:brightness-110 transition-all"
                >
                  Değişiklikleri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
