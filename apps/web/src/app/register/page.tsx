'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, ArrowRight, User, Mail, Lock, Globe } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    companyName: '',
    slug: '',
    fullName: '',
    email: '',
    password: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCompanyNameChange = (name: string) => {
    const generatedSlug = name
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

    setFormData({
      ...formData,
      companyName: name,
      slug: generatedSlug,
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantName: formData.companyName,
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Kayıt işlemi gerçekleştirilemedi.');
      }

      const data = await res.json();
      if (data.accessToken) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      const currentHost = window.location.host;
      if (formData.slug && currentHost.includes('lvh.me')) {
        const tokenParam = encodeURIComponent(data.accessToken || '');
        const userParam = encodeURIComponent(JSON.stringify(data.user || {}));
        window.location.href = `http://${formData.slug}.lvh.me:3000/app?token=${tokenParam}&user=${userParam}`;
      } else {
        router.push('/app');
      }
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-[#1e293b] flex items-center justify-center p-6 selection:bg-[#f06e5b] selection:text-white">
      <div className="bg-white border border-slate-200/80 p-8 md:p-10 rounded-3xl w-full max-w-lg space-y-6 shadow-xl shadow-slate-200/60">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] flex items-center justify-center text-white shadow-md shadow-rose-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-slate-900">ConstructERP</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-900 pt-2">Yeni Firma (Tenant) Kaydı</h2>
          <p className="text-slate-400 text-xs">SaaS İnşaat Yönetim Hesabınızı 1 Dakikada Açın</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">İnşaat Şirketi / Firma Adı</label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                placeholder="ör: Yılmaz Yapı A.Ş."
                value={formData.companyName}
                onChange={(e) => handleCompanyNameChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-slate-800 focus:outline-none focus:border-[#f06e5b] focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Firma Özel URL Bağlantısı (Tenant Slug)</label>
            <div className="relative">
              <Globe className="w-4 h-4 text-[#f06e5b] absolute left-3.5 top-3" />
              <input
                type="text"
                required
                placeholder="yilmaz-yapi"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full bg-rose-50/50 border border-rose-200 rounded-xl pl-10 pr-4 py-2.5 text-[#f06e5b] font-mono text-xs font-bold focus:outline-none focus:border-[#f06e5b]"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">Erişim Adresiniz: https://{formData.slug || 'firma-adi'}.constructerp.com</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Yönetici Adı Soyadı</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Ahmet Yılmaz"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-slate-800 focus:outline-none focus:border-[#f06e5b] focus:bg-white transition-all font-medium"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">E-posta Adresi</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="ahmet@yilmazyapi.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-slate-800 focus:outline-none focus:border-[#f06e5b] focus:bg-white transition-all font-medium"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Şifre</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                placeholder="En az 6 karakter"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-slate-800 focus:outline-none focus:border-[#f06e5b] focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{isLoading ? 'Şirket Hesabı Oluşturuluyor...' : 'Firmayı Oluştur ve Başla'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-500">
          Zaten bir hesabınız var mı?{' '}
          <Link href="/login" className="text-[#f06e5b] font-bold hover:underline">
            Giriş Yapın
          </Link>
        </div>
      </div>
    </div>
  );
}
