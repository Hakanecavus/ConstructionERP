'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, ArrowRight, Lock, Mail, Sparkles, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [isTenantSubdomain, setIsTenantSubdomain] = useState(false);
  const [tenantChecking, setTenantChecking] = useState(false);
  const [tenantNotFound, setTenantNotFound] = useState(false);
  const [tenantNotFoundSlug, setTenantNotFoundSlug] = useState('');
  const [tenantInfo, setTenantInfo] = useState<any>(null);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const host = window.location.host;
      const parts = host.split('.');
      if (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') {
        const sub = parts[0];
        setIsTenantSubdomain(true);
        setTenantChecking(true);

        const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        fetch(`${apiHost}/api/v1/auth/tenant-check/${sub}`)
          .then((res) => {
            if (!res.ok) {
              setTenantNotFound(true);
              setTenantNotFoundSlug(sub);
            } else {
              return res.json().then((data) => setTenantInfo(data));
            }
          })
          .catch(() => {})
          .finally(() => setTenantChecking(false));
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (typeof window !== 'undefined') {
        const host = window.location.host;
        const parts = host.split('.');
        if (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'admin') {
          headers['x-tenant-subdomain'] = parts[0];
        }
      }

      const res = await fetch(`${apiHost}/api/v1/auth/login`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Geçersiz e-posta veya şifre.');
      }

      const data = await res.json();
      if (data.accessToken && data.user) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.removeItem('isDemoMode');
        router.push('/app');
      } else {
        throw new Error('Giriş yanıtı doğrulanamadı.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Giriş yapılırken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  if (tenantChecking) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 font-sans">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-rose-500 border-t-transparent animate-spin" />
          <span className="font-bold text-sm text-slate-300">Şirket Hesabı Doğrulanıyor...</span>
        </div>
      </div>
    );
  }

  if (tenantNotFound) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full text-center space-y-6 bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto text-2xl font-black border border-rose-500/30">
            404
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-slate-100">Şirket Hesabı Bulunamadı</h1>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              <strong className="text-rose-400 font-mono text-xs">"{tenantNotFoundSlug}.constructerp.com"</strong> adında kayıtlı aktif bir şirket hesabı bulunmamaktadır.
            </p>
          </div>
          <div className="pt-2 space-y-3 text-xs font-bold">
            <a
              href="http://lvh.me:3000/register"
              className="block w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-lg shadow-rose-500/20"
            >
              Yeni Şirket (Tenant) Hesabı Aç
            </a>
            <a
              href="http://lvh.me:3000"
              className="block w-full py-3.5 rounded-2xl border border-slate-800 text-slate-400 hover:bg-slate-850"
            >
              Ana Sayfaya Dön
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-[#1e293b] flex items-center justify-center p-6 selection:bg-[#f06e5b] selection:text-white">
      <div className="bg-white border border-slate-200/80 p-8 md:p-10 rounded-3xl w-full max-w-md space-y-6 shadow-xl shadow-slate-200/60">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] flex items-center justify-center text-white shadow-md shadow-rose-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-slate-900">ConstructERP</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-900 pt-2">
            {tenantInfo?.name ? `${tenantInfo.name}` : 'Firma Kullanıcı Girişi'}
          </h2>
          <p className="text-slate-400 text-xs">
            {tenantInfo?.name ? 'Kurumsal Giriş Portalı' : 'SaaS İnşaat ERP Yönetim Paneline Erişim'}
          </p>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">E-posta Adresi</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                placeholder="ornek@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-slate-800 focus:outline-none focus:border-[#f06e5b] focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Şifre</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-slate-800 focus:outline-none focus:border-[#f06e5b] focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{isLoading ? 'Giriş Yapılıyor...' : 'Oturum Aç'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {!isTenantSubdomain && (
          <div className="pt-2 text-center text-xs text-slate-500 space-y-3">
            <p>
              Hesabınız yok mu?{' '}
              <Link href="/register" className="text-[#f06e5b] font-bold hover:underline">
                Ücretsiz Firma Kaydı Oluşturun
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
