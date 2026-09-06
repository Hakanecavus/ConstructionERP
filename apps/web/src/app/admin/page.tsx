'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Building2,
  Sun,
  Moon,
  LogOut,
  Lock,
  CheckCircle2,
  Shield,
  Key,
  Mail,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { BackofficeModule, TenantCompany, CouponCode, SaaSPlanItem } from '../../components/modules/BackofficeModule';

export default function SaaSAdminBackofficeApp() {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Super Admin Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Load saved theme & auth preference
  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('erp_admin_theme');
    if (savedTheme === 'light') {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    const savedAuth = localStorage.getItem('erp_admin_auth');
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const toggleDarkMode = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    localStorage.setItem('erp_admin_theme', nextMode ? 'dark' : 'light');
    if (nextMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');

    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: adminEmail.trim(),
          password: adminPassword.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Geçersiz e-posta veya şifre.');
      }

      const data = await res.json();
      if (data.accessToken && data.user) {
        if (data.user.role !== 'SUPER_ADMIN') {
          throw new Error('Bu alana sadece Süper Admin yetkisine sahip hesaplar giriş yapabilir.');
        }
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('erp_admin_auth', 'true');
        setIsAuthenticated(true);
        setLoginError('');
      } else {
        throw new Error('Giriş doğrulanamadı.');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Giriş yapılamadı.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('erp_admin_auth');
  };

  // SaaS Tenants Initial State
  const [tenants, setTenants] = useState<TenantCompany[]>([
    {
      id: 'tenant-1',
      name: 'Esen İnşaat Taahhüt A.Ş.',
      subdomain: 'esen-insaat-taahhut.erp.com',
      dbName: 'construction_erp_tenant_esen_insaat_taahhut',
      adminEmail: 'hakan.cavus@eseninsaat.com',
      adminName: 'Hakan Çavuş',
      plan: 'ENTERPRISE',
      mrr: 25000,
      licenseStartDate: '2026-01-01',
      licenseEndDate: '2026-12-31',
      activeUsersCount: 14,
      activeProjectsCount: 2,
      maxProjectsAllowed: 999,
      status: 'ACTIVE',
    },
    {
      id: 'tenant-2',
      name: 'Özdemir Yapı & İnşaat Ltd. Şti.',
      subdomain: 'ozdemir-yapi-insaat.erp.com',
      dbName: 'construction_erp_tenant_ozdemir_yapi_insaat',
      adminEmail: 'ahmet@ozdemirinsaat.com',
      adminName: 'Ahmet Özdemir',
      plan: 'PROFESSIONAL',
      mrr: 12500,
      licenseStartDate: '2025-09-15',
      licenseEndDate: '2026-09-15',
      activeUsersCount: 6,
      activeProjectsCount: 1,
      maxProjectsAllowed: 10,
      status: 'ACTIVE',
    },
    {
      id: 'tenant-3',
      name: 'Yılmaz Mimarlık & Taahhüt',
      subdomain: 'yilmaz-mimarlik-taahhut.erp.com',
      dbName: 'construction_erp_tenant_yilmaz_mimarlik_taahhut',
      adminEmail: 'zeynep@yilmazmimarlik.com',
      adminName: 'Zeynep Yılmaz',
      plan: 'STARTER',
      mrr: 5000,
      licenseStartDate: '2025-10-01',
      licenseEndDate: '2026-09-30',
      activeUsersCount: 3,
      activeProjectsCount: 1,
      maxProjectsAllowed: 1,
      status: 'EXPIRING',
    },
  ]);

  // SaaS Promo Coupons Initial State
  const [coupons, setCoupons] = useState<CouponCode[]>([
    {
      id: 'coup-1',
      code: 'INSAAT2026',
      discountPercentage: 20,
      maxUsages: 50,
      currentUsages: 12,
      expiryDate: '2026-12-31',
      isActive: true,
    },
    {
      id: 'coup-2',
      code: 'LANSMAN50',
      discountPercentage: 50,
      maxUsages: 10,
      currentUsages: 8,
      expiryDate: '2026-09-30',
      isActive: true,
    },
  ]);

  const [plans, setPlans] = useState<SaaSPlanItem[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      fetch(`${apiHost}/api/v1/admin/tenants`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setTenants(data);
          }
        })
        .catch(() => {});

      fetch(`${apiHost}/api/v1/admin/plans`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setPlans(data);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated]);

  const handleCreateTenant = async (tenant: TenantCompany) => {
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const slug = tenant.name
        .toLowerCase()
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ı/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

      const res = await fetch(`${apiHost}/api/v1/admin/tenants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
        body: JSON.stringify({
          name: tenant.name,
          adminName: tenant.adminName,
          fullName: tenant.adminName,
          slug,
          email: tenant.adminEmail,
          password: (tenant as any).password || '123456',
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setTenants([created, ...tenants]);
        return;
      }
    } catch (e) {
      console.warn('Backend tenant create notice:', e);
    }
    setTenants([tenant, ...tenants]);
  };

  const handleUpdateTenant = async (updatedTenant: TenantCompany) => {
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/admin/tenants/${updatedTenant.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
        body: JSON.stringify({
          name: updatedTenant.name,
          plan: updatedTenant.plan,
          mrr: updatedTenant.mrr,
          licenseStartDate: updatedTenant.licenseStartDate,
          licenseEndDate: updatedTenant.licenseEndDate,
          maxProjectsAllowed: updatedTenant.maxProjectsAllowed,
          status: updatedTenant.status,
          isActive: updatedTenant.status === 'ACTIVE' || updatedTenant.status === 'EXPIRING',
        }),
      });

      if (res.ok) {
        const refreshed = await fetch(`${apiHost}/api/v1/admin/tenants`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
          },
        }).then((r) => r.json()).catch(() => null);
        if (Array.isArray(refreshed)) {
          setTenants(refreshed);
          return;
        }
      }
    } catch (e) {
      console.warn('Backend tenant update notice:', e);
    }
    setTenants(tenants.map((t) => (t.id === updatedTenant.id ? updatedTenant : t)));
  };

  const handleToggleTenantStatus = async (tenantId: string, isActive: boolean) => {
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/admin/tenants/${tenantId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
        body: JSON.stringify({ isActive }),
      });

      if (res.ok) {
        const refreshed = await fetch(`${apiHost}/api/v1/admin/tenants`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
          },
        }).then((r) => r.json()).catch(() => null);
        if (Array.isArray(refreshed)) {
          setTenants(refreshed);
          return;
        }
      }
    } catch (e) {
      console.warn('Backend tenant status toggle notice:', e);
    }

    setTenants(
      tenants.map((t) => (t.id === tenantId ? { ...t, status: isActive ? 'ACTIVE' : 'SUSPENDED' } : t))
    );
  };

  const handleDeleteTenant = async (tenantId: string) => {
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/admin/tenants/${tenantId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
      });

      if (res.ok) {
        setTenants((prev) => prev.filter((t) => t.id !== tenantId));
        return;
      }
    } catch (e) {
      console.warn('Backend tenant delete notice:', e);
    }

    setTenants((prev) => prev.filter((t) => t.id !== tenantId));
  };

  const handleCreatePlan = async (planData: any) => {
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/admin/plans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
        body: JSON.stringify(planData),
      });

      if (res.ok) {
        const created = await res.json();
        setPlans((prev) => [...prev, created]);
        return;
      }
    } catch (e) {
      console.warn('Create plan API notice:', e);
    }
  };

  const handleUpdatePlan = async (planData: SaaSPlanItem) => {
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/admin/plans/${planData.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
        body: JSON.stringify(planData),
      });

      if (res.ok) {
        const updated = await res.json();
        setPlans((prev) => prev.map((p) => (p.id === planData.id ? updated : p)));
        return;
      }
    } catch (e) {
      console.warn('Update plan API notice:', e);
    }
    setPlans((prev) => prev.map((p) => (p.id === planData.id ? planData : p)));
  };

  const handleDeletePlan = async (planId: string) => {
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/admin/plans/${planId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
      });

      if (res.ok) {
        setPlans((prev) => prev.filter((p) => p.id !== planId));
        return;
      }
    } catch (e) {
      console.warn('Delete plan API notice:', e);
    }
    setPlans((prev) => prev.filter((p) => p.id !== planId));
  };

  const handleCreateCoupon = (coupon: CouponCode) => {
    setCoupons([coupon, ...coupons]);
  };

  const handleUpdateCoupon = (updatedCoupon: CouponCode) => {
    setCoupons(coupons.map((c) => (c.id === updatedCoupon.id ? updatedCoupon : c)));
  };

  const handleToggleCouponStatus = (couponId: string) => {
    setCoupons(
      coupons.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const bgMain = isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const headerBg = isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200';
  const cardBg = isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm';
  const textTitle = isDarkMode ? 'text-slate-100' : 'text-slate-900 font-extrabold';
  const textSub = isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold';
  const inputBg = isDarkMode 
    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600' 
    : 'bg-slate-50 border-slate-300 text-slate-800 placeholder:text-slate-400';

  const badgeGreen = isDarkMode
    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
    : 'bg-emerald-100 text-emerald-800 border-emerald-300';
  const badgeCoral = isDarkMode
    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
    : 'bg-amber-100 text-amber-800 border-amber-300';
  const badgeRose = isDarkMode
    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
    : 'bg-rose-100 text-rose-800 border-rose-300';

  if (!isAuthenticated) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${bgMain}`}>
        <div className={`w-full max-w-md p-8 rounded-3xl border shadow-2xl space-y-6 ${cardBg}`}>
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-[#f06e5b]/10 border border-[#f06e5b]/30 text-[#f06e5b] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-9 h-9" />
            </div>
            <h1 className={`text-2xl font-black tracking-tight ${textTitle}`}>ConstructERP Backoffice</h1>
            <p className={`text-xs ${textSub}`}>SaaS Platform Yönetim Paneli Girişi</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            {loginError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Süper Admin E-Posta</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@constructerp.com"
                  className={`w-full rounded-xl pl-10 pr-3.5 py-2.5 text-sm border focus:outline-none ${inputBg}`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Şifre</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full rounded-xl pl-10 pr-3.5 py-2.5 text-sm border focus:outline-none ${inputBg}`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-[#f06e5b] to-rose-600 hover:from-rose-500 hover:to-rose-700 text-white font-extrabold rounded-xl shadow-lg shadow-rose-500/25 transition-all flex items-center justify-center gap-2 text-sm"
            >
              {isLoading ? (
                <span>Giriş Yapılıyor...</span>
              ) : (
                <>
                  <span>Yönetim Paneline Giriş Yap</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${bgMain}`}>
      {/* HEADER */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md px-6 py-4 flex items-center justify-between ${headerBg}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#f06e5b]/10 border border-[#f06e5b]/30 text-[#f06e5b] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className={`font-black text-lg flex items-center gap-2 ${textTitle}`}>
              <span>ConstructERP</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#f06e5b]/20 text-[#f06e5b] border border-[#f06e5b]/30">
                SaaS Super Admin
              </span>
            </h1>
            <p className={`text-xs ${textSub}`}>Müşteri Şirketler (Tenants), Lisanslar & Platform Ayarları</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleDarkMode}
            className={`p-2.5 rounded-xl border transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-slate-100 border-slate-300 text-slate-700'
            }`}
            title="Tema Değiştir"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={handleAdminLogout}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-rose-700 hover:bg-slate-200'
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#f06e5b]" />
            <h2 className={`font-extrabold text-xl ${textTitle}`}>Platform SaaS Müşterileri Yönetimi</h2>
          </div>

          <span className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold ${
            isDarkMode ? 'bg-rose-500/20 text-rose-300' : 'bg-rose-100 text-rose-800 border border-rose-200'
          }`}>
            SaaS Root Level Access
          </span>
        </div>

        {/* BACKOFFICE MODULE UI */}
        <BackofficeModule
          tenants={tenants}
          coupons={coupons}
          plans={plans}
          handleCreateTenant={handleCreateTenant}
          handleUpdateTenant={handleUpdateTenant}
          handleToggleTenantStatus={handleToggleTenantStatus}
          handleDeleteTenant={handleDeleteTenant}
          handleCreateCoupon={handleCreateCoupon}
          handleUpdateCoupon={handleUpdateCoupon}
          handleToggleCouponStatus={handleToggleCouponStatus}
          handleCreatePlan={handleCreatePlan}
          handleUpdatePlan={handleUpdatePlan}
          handleDeletePlan={handleDeletePlan}
          isDarkMode={isDarkMode}
          cardBg={cardBg}
          textTitle={textTitle}
          textSub={textSub}
          inputBg={inputBg}
          badgeCoral={badgeCoral}
          badgeGreen={badgeGreen}
          badgeRose={badgeRose}
        />
      </main>
    </div>
  );
}
