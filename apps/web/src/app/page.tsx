'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  Truck,
  FileText,
  Package,
  Users,
  HardHat,
  Check,
  ArrowRight,
  Star,
  Sparkles,
  Play,
  Layers,
  ChevronRight,
  ShieldCheck,
  Table,
  CheckCircle2,
} from 'lucide-react';

import { AlertModal } from '../components/modals/AlertModal';

export default function LandingPage() {
  const [email, setEmail] = useState('');
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [dynamicPlans, setDynamicPlans] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [alertModalConfig, setAlertModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    variant?: 'warning' | 'error' | 'info' | 'success';
  }>({
    isOpen: false,
    title: '',
    message: '',
    variant: 'error',
  });

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const parts = window.location.hostname.split('.');
      if (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') {
        window.location.href = '/login';
        return;
      }
    }
    const fetchPlans = async () => {
      try {
        const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${apiHost}/api/v1/plans`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setDynamicPlans(data.filter((p: any) => p.isActive && p.isPublic !== false && p.code !== 'TRIAL'));
          }
        }
      } catch (e) {
        console.warn('Plans fetch notice:', e);
      }
    };
    fetchPlans();
  }, []);

  const handleDemoLogin = async () => {
    setLoadingDemo(true);
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/auth/demo-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error('Demo sistemi başlatılamadı.');
      const data = await res.json();

      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('isDemoMode', 'true');

      window.location.href = '/app';
    } catch (err: any) {
      setAlertModalConfig({
        isOpen: true,
        title: 'Demo Bağlantı Hatası',
        message: 'Demo sistemine bağlanırken hata oluştu: ' + (err.message || 'Sunucu hatası'),
        variant: 'error',
      });
    } finally {
      setLoadingDemo(false);
    }
  };

  const defaultPlans = [
    {
      id: 'p1',
      name: 'Starter',
      code: 'STARTER',
      monthlyPrice: 2990,
      maxProjects: 3,
      maxUsers: 5,
      badgeTag: 'Başlangıç',
      isPopular: false,
      description: 'Küçük ölçekli müteahhitler ve şantiyeler için başlangıç paketi.',
      features: [
        '3 Aktif Şantiye Kaydı',
        '5 Kullanıcı Hesabı',
        'Firma Özel Subdomain',
        'Beton Fişi & Metraj Takibi',
        'Şantiye Günlük Defteri',
        'Ambar & Stok Yönetimi',
      ],
    },
    {
      id: 'p2',
      name: 'Professional',
      code: 'PROFESSIONAL',
      monthlyPrice: 5990,
      maxProjects: 10,
      maxUsers: 25,
      badgeTag: 'En Çok Tercih Edilen',
      isPopular: true,
      description: 'Büyüyen inşaat firmaları ve çoklu şantiye yönetimi.',
      features: [
        '10 Aktif Şantiye Kaydı',
        '25 Kullanıcı Hesabı',
        'Firma Özel Subdomain',
        'Saha Personel & Puantaj',
        'Taşeron & Hakediş Sözleşmeleri',
        'Malzeme Satınalma Onayı',
        'İSG Denetimi & Kalite Kontrol',
        'Flutter Mobil Saha App',
      ],
    },
    {
      id: 'p3',
      name: 'Enterprise',
      code: 'ENTERPRISE',
      monthlyPrice: 12990,
      maxProjects: 999,
      maxUsers: 999,
      badgeTag: 'Sınırsız Güç',
      isPopular: false,
      description: 'Büyük taahhüt firmaları için sınırsız şantiye ve özel yetki yönetimi.',
      features: [
        'Sınırsız Şantiye & Kullanıcı',
        'Özel Rol & RBAC Yetki Matrisi',
        'Tedarikçi İhale & Teklif (Procurement)',
        'Özel Rol & RBAC Yetki Matrisi',
        'Gelir / Gider & Maliyet Kontrol',
        '7/24 Özel Müşteri Temsilcisi & SLA',
      ],
    },
  ];

  const plansToDisplay = dynamicPlans.length > 0
    ? dynamicPlans.map((p) => ({
        ...p,
        features: p.code === 'STARTER'
          ? [
              `${p.maxProjects} Aktif Şantiye Kaydı`,
              `${p.maxUsers} Kullanıcı Hesabı`,
              'Firma Özel Subdomain',
              'Beton Fişi & Metraj Takibi',
              'Şantiye Günlük Defteri',
              'Ambar & Stok Yönetimi',
            ]
          : p.code === 'PROFESSIONAL'
          ? [
              `${p.maxProjects} Aktif Şantiye Kaydı`,
              `${p.maxUsers} Kullanıcı Hesabı`,
              'Firma Özel Subdomain',
              'Saha Personel & Puantaj',
              'Taşeron & Hakediş Sözleşmeleri',
              'Malzeme Satınalma Onayı',
              'İSG Denetimi & Kalite Kontrol',
              'Flutter Mobil Saha App',
            ]
          : [
              'Sınırsız Şantiye & Kullanıcı',
              'Özel Rol & RBAC Yetki Matrisi',
              'Tedarikçi İhale & Teklif (Procurement)',
              'Özel Rol & RBAC Yetki Matrisi',
              'Gelir / Gider & Maliyet Kontrol',
              '7/24 Özel Müşteri Temsilcisi & SLA',
            ],
      }))
    : defaultPlans;

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-[#1e293b] font-sans antialiased selection:bg-[#f06e5b] selection:text-white">
      {/* Top Floating Navbar */}
      <div className="pt-6 px-4 md:px-8 max-w-7xl mx-auto">
        <header className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl px-6 h-16 flex items-center justify-between shadow-[0_2px_15px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] flex items-center justify-center text-white shadow-md shadow-rose-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">ConstructERP</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-slate-600">
            <a href="#features" className="hover:text-[#f06e5b] transition-colors">Özellikler</a>
            <a href="#showcase" className="hover:text-[#f06e5b] transition-colors">Şantiye Modülleri</a>
            <a href="#pricing" className="hover:text-[#f06e5b] transition-colors">Fiyatlandırma</a>
            <a href="#compare" className="hover:text-[#f06e5b] transition-colors">Paket Karşılaştırma</a>
            <a href="#testimonials" className="hover:text-[#f06e5b] transition-colors">Referanslar</a>
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={handleDemoLogin}
              disabled={loadingDemo}
              className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{loadingDemo ? 'Giriş Yapılıyor...' : '⚡ Canlı Demo'}</span>
            </button>
            <Link
              href="/register"
              className="bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-rose-500/20 transition-all flex items-center gap-2"
            >
              <span>Ücretsiz Deneyin</span>
            </Link>
          </div>
        </header>
      </div>

      {/* Hero Section */}
      <section className="pt-16 pb-12 px-6 max-w-5xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
          Şantiyelerinizi ve Beton Dökümlerinizi Akıllı ERP İle Yönetin
        </h1>

        <p className="text-slate-500 text-sm md:text-base max-w-xl mx-auto font-medium leading-relaxed">
          Beton fişleri, şantiye günlük defteri, işçi puantajı ve satınalma taleplerini şeffaf, hızlı ve performanslı tek bir SaaS platformundan kontrol edin.
        </p>

        {/* Action Buttons: Canlı Demo & Ücretsiz Deneyin */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={handleDemoLogin}
            disabled={loadingDemo}
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-xl shadow-slate-900/15 transition-all flex items-center justify-center gap-2.5 group cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
            <span>{loadingDemo ? 'Demo Hazırlanıyor...' : '⚡ Canlı Demoyu İncele (Test İnşaat A.Ş.)'}</span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </button>
          <Link
            href="/register"
            className="w-full sm:w-auto bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
          >
            <span>Ücretsiz Deneyin</span>
          </Link>
        </div>

        <p className="text-[11px] text-slate-400 font-medium">Verileriniz tam güvendedir • Kredi kartı gerekmez</p>
      </section>

      {/* Pricing Section (Dynamic from Super Admin Database) */}
      <section id="pricing" className="py-16 px-6 max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <span className="px-3 py-1 rounded-full bg-rose-500/10 text-[#f06e5b] text-xs font-extrabold uppercase tracking-wider">
            CANLI SİSTEM PAKETLERİ
          </span>
          <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight pt-1">
            Her Ekip İçin Şeffaf ve Uygun Fiyatlandırma
          </h2>
          <p className="text-slate-500 text-xs md:text-sm max-w-lg mx-auto font-medium">
            Sistem Yöneticisi panelinde güncellenen canlı paketler. Gizli ücret yok, sürpriz yok.
          </p>
        </div>

        {/* DYNAMIC PRICING CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plansToDisplay.map((plan) => {
            const isHighlighted = plan.isPopular || plan.code === 'PROFESSIONAL';
            return (
              <div
                key={plan.id || plan.code}
                className={`bg-white p-6 md:p-8 rounded-3xl space-y-6 flex flex-col justify-between transition-all duration-200 relative ${
                  isHighlighted
                    ? 'border-2 border-[#f06e5b] shadow-xl shadow-rose-500/10'
                    : 'border border-slate-200/80 shadow-sm hover:shadow-md'
                }`}
              >
                {plan.badgeTag && (
                  <span
                    className={`absolute -top-3 right-6 text-white text-[10px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider shadow-sm ${
                      isHighlighted ? 'bg-[#f06e5b]' : 'bg-slate-800'
                    }`}
                  >
                    {plan.badgeTag}
                  </span>
                )}

                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 text-[#f06e5b] flex items-center justify-center text-base font-bold shadow-inner">
                    🚀
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xl text-slate-900">{plan.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 min-h-[32px]">{plan.description}</p>
                  </div>

                  <div className="text-3xl md:text-4xl font-black text-slate-900 pt-1">
                    ₺{Number(plan.monthlyPrice).toLocaleString('tr-TR')}
                    <span className="text-xs font-normal text-slate-400"> / ay</span>
                  </div>

                  <ul className="space-y-3 text-xs font-medium text-slate-600 pt-4 border-t border-slate-100">
                    {plan.features.map((feat: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-500 stroke-[3] shrink-0" />
                        <span className="font-semibold text-slate-700">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4">
                  <Link
                    href="/register"
                    className={`block text-center w-full py-3 rounded-xl text-xs font-bold transition-all shadow-md ${
                      isHighlighted
                        ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-rose-500/20 hover:opacity-95'
                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {plan.code === 'ENTERPRISE' ? 'Satış Ekibiyle İletişime Geçin' : 'Hemen Başlayın'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* PACKAGE FEATURES COMPARISON TABLE */}
        <div id="compare" className="pt-12 space-y-6">
          <div className="text-center space-y-2">
            <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider">
              DETAYLI DETAY MATRİSİ
            </span>
            <h3 className="text-2xl md:text-3xl font-black text-slate-900">
              Paket Özellikleri & Modül Karşılaştırması
            </h3>
            <p className="text-slate-500 text-xs font-medium max-w-lg mx-auto">
              Hangi pakette hangi şantiye modülünün yer aldığını ve yetki kapsamasını yan yana inceleyin.
            </p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-3xl p-4 md:p-6 shadow-xl shadow-slate-200/50 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90">
                  <th className="py-4 px-4 font-black text-slate-800 uppercase tracking-wider text-[11px] min-w-[220px]">
                    Modül & Platform Özelliği
                  </th>
                  <th className="py-4 px-4 font-black text-slate-500 text-center min-w-[110px]">Trial (Deneme)</th>
                  <th className="py-4 px-4 font-black text-slate-800 text-center min-w-[110px]">Starter</th>
                  <th className="py-4 px-4 font-black text-[#f06e5b] text-center min-w-[120px] bg-rose-50/50 rounded-t-xl">
                    Professional (Pro) ⭐
                  </th>
                  <th className="py-4 px-4 font-black text-indigo-600 text-center min-w-[120px]">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {/* CATEGORY: Kapasite */}
                <tr className="bg-slate-100/70 font-black text-[11px] text-slate-700 uppercase tracking-wider">
                  <td colSpan={5} className="py-2.5 px-4 text-[#f06e5b]">📊 Kapasite & Lisans Sınırları</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Aktif Şantiye Kaydı Limiti</td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-500">1 Şantiye</td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">3 Şantiye</td>
                  <td className="py-3.5 px-4 text-center font-bold text-[#f06e5b] bg-rose-50/30">10 Şantiye</td>
                  <td className="py-3.5 px-4 text-center font-black text-emerald-600">Sınırsız ♾️</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Kullanıcı Hesabı Sayısı</td>
                  <td className="py-3.5 px-4 text-center text-slate-500">2 Kullanıcı</td>
                  <td className="py-3.5 px-4 text-center text-slate-800">5 Kullanıcı</td>
                  <td className="py-3.5 px-4 text-center font-bold text-[#f06e5b] bg-rose-50/30">25 Kullanıcı</td>
                  <td className="py-3.5 px-4 text-center font-black text-emerald-600">Sınırsız ♾️</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Firma Özel Subdomain (`firma.constructerp.com`)</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Var</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Var</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓ Var</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Var</td>
                </tr>

                {/* CATEGORY: Saha Modülleri */}
                <tr className="bg-slate-100/70 font-black text-[11px] text-slate-700 uppercase tracking-wider">
                  <td colSpan={5} className="py-2.5 px-4 text-[#f06e5b]">🏗️ Saha & İmalat Yönetimi Modülleri</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Şantiye Günlük Defteri (Hava, İşçi, İmalat Notları)</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Beton İrsaliye Fişi & Metraj Takibi</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Saha Personel Puantajı & Fazla Mesai Takibi</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Taşeron & Hakediş Sözleşme Takibi</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>

                {/* CATEGORY: Satınalma & Depo */}
                <tr className="bg-slate-100/70 font-black text-[11px] text-slate-700 uppercase tracking-wider">
                  <td colSpan={5} className="py-2.5 px-4 text-[#f06e5b]">📦 Depo, Satınalma & İhale</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Malzeme Satınalma Talepleri & Merkez Onayı</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Ambar & Depo Stok Yönetimi (Inventory)</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Tedarikçi İhale & Teklif Toplama (Procurement)</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300 bg-rose-50/30">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>

                {/* CATEGORY: Kalite, İSG & Ekipman */}
                <tr className="bg-slate-100/70 font-black text-[11px] text-slate-700 uppercase tracking-wider">
                  <td colSpan={5} className="py-2.5 px-4 text-[#f06e5b]">🛡️ Kalite, İSG & Ekipman Takibi</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">İş Sağlığı & Güvenliği (İSG) Denetimi & KKD Zimmeti</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Kalite Kontrol & Punch List Eksik Takibi</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Araç & İş Makinesi Zimmet & Bakım Takibi</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-rose-50/30">✓</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓</td>
                </tr>

                {/* CATEGORY: Gelişmiş Kurumsal Yetkiler */}
                <tr className="bg-slate-100/70 font-black text-[11px] text-slate-700 uppercase tracking-wider">
                  <td colSpan={5} className="py-2.5 px-4 text-[#f06e5b]">👑 Gelişmiş Kurumsal Yetkiler & Destek</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Özel Rol & RBAC Yetki Matrisi Tanımlama</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300 bg-rose-50/30">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Var</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">Maliyet Kontrol & Bütçe Yönetimi (Finance)</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300 bg-rose-50/30">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Var</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 text-slate-800">7/24 Özel Müşteri Temsilcisi & SLA Garanti</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300">—</td>
                  <td className="py-3.5 px-4 text-center text-slate-300 bg-rose-50/30">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Var</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Trusted By Logos */}
      <section className="py-8 bg-white border-y border-slate-200/60">
        <div className="max-w-6xl mx-auto px-6 text-center space-y-4">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Sektörün Lider İnşaat Firmaları Tarafından Tercih Ediliyor
          </p>
          <div className="flex flex-wrap items-center justify-center gap-10 opacity-70 font-extrabold text-slate-700 text-sm tracking-wide">
            <span>YILMAZ YAPI</span>
            <span>MASLAK TOWERS</span>
            <span>KADIKÖY PROJE</span>
            <span>VADİ İNŞAAT</span>
            <span>NEXUS BUILD</span>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-16 px-6 max-w-6xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900">
            İnşaat Sektörünün En İyileri Tarafından Güvenilen Platform
          </h2>
          <p className="text-slate-500 text-xs md:text-sm max-w-md mx-auto">
            Küçük ölçekli müteahhitlerden büyük kurumsal inşaat firmalarına kadar tüm saha operasyonlarını kolaylaştırıyoruz.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-b from-rose-50/50 to-white border border-slate-200/80 p-6 rounded-3xl space-y-4 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-white border border-rose-100 flex items-center justify-center text-[#f06e5b] shadow-sm">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Beton Fişi & Metraj</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Mikser plakası, pompa, santral adı, slump ve beton sınıfıyla irsaliyelerinizi anında dijitalleştirin.
            </p>
          </div>

          <div className="bg-gradient-to-b from-slate-50/80 to-white border border-slate-200/80 p-6 rounded-3xl space-y-4 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 shadow-sm">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Personel & Puantaj</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Kalıpçı, demirci ve işçilerin günlük puantaj ve yevmiyelerini şantiyeden merkeze anında aktarın.
            </p>
          </div>

          <div className="bg-gradient-to-b from-emerald-50/50 to-white border border-slate-200/80 p-6 rounded-3xl space-y-4 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-white border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm">
              <Package className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Malzeme Satınalma</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Şantiye malzeme taleplerini merkez onay akışına sokun ve stok yönetimini optimize edin.
            </p>
          </div>
        </div>
      </section>

      {/* Side-by-Side Showcase */}
      <section id="showcase" className="py-16 px-6 max-w-6xl mx-auto">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-8 md:p-12 shadow-lg grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-black text-slate-900 leading-tight">
              Şantiye ve Merkez Arasında Kesintisiz Veri Yönetimi
            </h2>
            <p className="text-slate-500 text-xs md:text-sm leading-relaxed">
              Şantiye ve merkez ekipleriniz arasında tüm verileri kolayca paylaşın, düzenleyin ve tek bir güvenli SaaS platformundan kontrol edin.
            </p>

            <ul className="space-y-3 text-xs font-bold text-slate-700">
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-md bg-emerald-500 text-white flex items-center justify-center text-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Görev ve İlerleme Takibini Kolaylaştırın</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-md bg-emerald-500 text-white flex items-center justify-center text-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Veriye Dayalı Akıllı Kararlar Alın</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-md bg-emerald-500 text-white flex items-center justify-center text-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Karmaşa Olmadan Ekip Çalışması</span>
              </li>
            </ul>

            <Link
              href="/register"
              className="inline-block bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md shadow-rose-500/20 transition-all"
            >
              Daha Fazla Bilgi Alın
            </Link>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
              <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#f06e5b]" />
                <span>Maslak Towers Projesi</span>
              </div>
              <span className="bg-emerald-100 text-emerald-700 text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                Aktif
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Konum:</span>
                <span className="font-bold text-slate-800">İstanbul / Sarıyer</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Ada / Parsel No:</span>
                <span className="font-mono font-bold text-slate-800">Ada: 1042 / Parsel: 8</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Yapı Ruhsat No:</span>
                <span className="font-mono font-bold text-slate-800">RUH-2025/8920</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Şantiye Şefi:</span>
                <span className="font-bold text-[#f06e5b]">Müh. Ahmet Yılmaz</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 px-6 max-w-6xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900">
            Her Ekip İçin Şeffaf ve Uygun Fiyatlandırma
          </h2>
          <p className="text-slate-500 text-xs">
            Hedeflerinize en uygun paketi seçin — gizli ücret yok, sürpriz yok.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Starter Plan */}
          <div className="bg-white border border-slate-200/80 p-6 rounded-3xl space-y-6 flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#f06e5b] flex items-center justify-center text-xs font-bold">🚀</span>
              <h3 className="font-bold text-lg text-slate-900">Başlangıç (Starter)</h3>
              <p className="text-[11px] text-slate-400">Başlangıç aşamasındaki küçük ekipler ve şantiyeler.</p>
              <div className="text-3xl font-black text-slate-900">
                ₺2.500 <span className="text-xs font-normal text-slate-400">/ ay</span>
              </div>
              <ul className="space-y-2.5 text-xs font-medium text-slate-600 pt-4 border-t border-slate-100">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> 1 Aktif Şantiye Kaydı</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Firma Özel Subdomain</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Beton Fişi & Metraj Takibi</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Şantiye Günlük Defteri</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="block text-center w-full py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-all"
            >
              Ücretsiz Başlayın
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="bg-white border-2 border-[#f06e5b] p-6 rounded-3xl space-y-6 flex flex-col justify-between shadow-md relative">
            <span className="absolute -top-3 right-6 bg-[#f06e5b] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
              En Çok Tercih Edilen
            </span>
            <div className="space-y-4">
              <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#f06e5b] flex items-center justify-center text-xs font-bold">🚀</span>
              <h3 className="font-bold text-lg text-slate-900">Profesyonel (Pro)</h3>
              <p className="text-[11px] text-slate-400">Büyüyen inşaat firmaları ve çoklu şantiyeler.</p>
              <div className="text-3xl font-black text-slate-900">
                ₺5.900 <span className="text-xs font-normal text-slate-400">/ ay</span>
              </div>
              <ul className="space-y-2.5 text-xs font-medium text-slate-600 pt-4 border-t border-slate-100">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> 10 Aktif Şantiye Kaydı</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Firma Özel Subdomain</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Saha Personel & Puantaj</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Malzeme Satınalma Onayı</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Flutter Mobil Saha App</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="block text-center w-full py-2.5 bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white font-bold rounded-xl text-xs shadow-md shadow-rose-500/20 transition-all"
            >
              Hemen Başlayın
            </Link>
          </div>

          {/* Enterprise Plan */}
          <div className="bg-white border border-slate-200/80 p-6 rounded-3xl space-y-6 flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#f06e5b] flex items-center justify-center text-xs font-bold">🚀</span>
              <h3 className="font-bold text-lg text-slate-900">Kurumsal (Enterprise)</h3>
              <p className="text-[11px] text-slate-400">Çok sayıda şantiyesi ve özel entegrasyon ihtiyacı olan büyük kurumlar.</p>
              <div className="text-3xl font-black text-slate-900">
                ₺12.000 <span className="text-xs font-normal text-slate-400">/ ay</span>
              </div>
              <ul className="space-y-2.5 text-xs font-medium text-slate-600 pt-4 border-t border-slate-100">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Sınırsız Şantiye Kaydı</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> Firma Özel Subdomain & Özel Entegrasyon</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" /> 7/24 Özel Müşteri Temsilcisi</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="block text-center w-full py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-all"
            >
              Satış Ekibiyle İletişime Geçin
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-16 px-6 bg-white border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto space-y-10 text-center">
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900">
              Sahada Kullanan Profesyonellerin Yorumları
            </h2>
            <p className="text-slate-500 text-xs">
              Her gün şantiye iş akışlarını ConstructERP ile yöneten yüzlerce mutlu firmaya katılın.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 space-y-3">
              <div className="flex gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-slate-600 text-xs leading-relaxed italic">
                "Şantiye takibi için daha önce birçok yazılım denedik ancak ConstructERP sadeliği ve hızıyla fark yarattı."
              </p>
              <div className="pt-2 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 font-bold flex items-center justify-center text-xs">
                  AY
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900">Ahmet Yılmaz</div>
                  <div className="text-[10px] text-slate-400">Maslak Towers Şantiye Şefi</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 space-y-3">
              <div className="flex gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-slate-600 text-xs leading-relaxed italic">
                "Sanki doğrudan şantiye şeflerinin ihtiyacı düşünülerek tasarlanmış. Beton irsaliyeleri ve puantaj takibi çocuk oyuncağı haline geldi."
              </p>
              <div className="pt-2 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold flex items-center justify-center text-xs">
                  MD
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900">Mehmet Demir</div>
                  <div className="text-[10px] text-slate-400">Kadıköy Proje Müdürü</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 space-y-3">
              <div className="flex gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-slate-600 text-xs leading-relaxed italic">
                "Hızla büyüyen bir müteahhit firma olarak şantiyelerimizi tek merkezden izlemek harika. Tüm ekibimizi 1 haftadan kısa sürede adapte ettik."
              </p>
              <div className="pt-2 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 font-bold flex items-center justify-center text-xs">
                  CP
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900">Can Pekcan</div>
                  <div className="text-[10px] text-slate-400">Vadi Yapı Satınalma Şefi</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 py-8 px-6 text-center text-slate-400 text-xs bg-slate-50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] flex items-center justify-center text-white text-xs font-bold">
              <Building2 className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-slate-800">ConstructERP SaaS</span>
          </div>
          <p>© 2026 ConstructERP SaaS Platformu. Tüm hakları saklıdır.</p>
        </div>
      </footer>

      <AlertModal
        isOpen={alertModalConfig.isOpen}
        onClose={() => setAlertModalConfig((prev) => ({ ...prev, isOpen: false }))}
        title={alertModalConfig.title}
        message={alertModalConfig.message}
        variant={alertModalConfig.variant}
        isDarkMode={false}
      />
    </div>
  );
}
