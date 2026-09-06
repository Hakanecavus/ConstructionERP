'use client';

import React, { useState, useEffect } from 'react';
import { X, UserPlus, Edit, Key, Shield, Building2, CheckCircle2, AlertCircle } from 'lucide-react';
import { CustomRole, INITIAL_CUSTOM_ROLES } from '../../types/rbac';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (userData: any) => void;
  editingUser?: any;
  customRoles?: CustomRole[];
  projects?: any[];
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
}

export const AddUserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customRoles = [],
  projects = [],
  isDarkMode = false,
  cardBg,
  textTitle,
  textSub,
  inputBg,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('SITE_MANAGER');
  const [selectedProject, setSelectedProject] = useState('Tüm Şantiyeler');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const modalBg = cardBg && cardBg !== 'bg-slate-900' ? cardBg : (isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-2xl');
  const modalTitle = textTitle && textTitle !== 'text-slate-100' ? textTitle : (isDarkMode ? 'text-slate-100' : 'text-slate-900');
  const modalSub = textSub && textSub !== 'text-slate-400' ? textSub : (isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold');
  const modalInput = inputBg && inputBg !== 'bg-slate-800' ? inputBg : (isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900');

  useEffect(() => {
    if (isOpen) {
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setMustChangePassword(false);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) return;

    setError('');
    setLoading(true);

    const matchedRole = customRoles.find((r) => r.id === selectedRole || r.name === selectedRole);
    const groupRole = matchedRole ? matchedRole.name : 'Şantiye Şefi';

    try {
      const result: any = await onSave({
        id: `user-${Date.now()}`,
        fullName,
        email,
        phone,
        password,
        mustChangePassword,
        role: selectedRole,
        groupRole,
        assignedProjects: [selectedProject],
        status: 'ACTIVE',
      });

      if (result && result.success === false) {
        setError(result.error || 'Kullanıcı eklenirken hata oluştu.');
        setLoading(false);
        return;
      }

      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setMustChangePassword(false);
      setError('');
      setLoading(false);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Kullanıcı eklenirken bir hata oluştu.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${modalBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-rose-600 flex items-center justify-center text-white font-black shadow-md">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-black text-base ${modalTitle}`}>✨ Yeni Kullanıcı / Personel Ekle</h3>
              <p className={`text-xs ${modalSub}`}>Sisteme yeni bir kullanıcı tanımlayın ve yetki grubu atayın.</p>
            </div>
          </div>
          <button onClick={onClose} className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-400' : 'hover:bg-slate-100 border-slate-200 text-slate-500'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-semibold">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
              <div className="flex-1 leading-relaxed">{error}</div>
            </div>
          )}
          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Ad Soyad *</label>
            <input
              type="text"
              required
              placeholder="Örn: Mehmet Akif Yılmaz"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${modalInput}`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block mb-1 font-bold ${modalSub}`}>E-Posta Adresi *</label>
              <input
                type="email"
                required
                placeholder="ornek@firma.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full rounded-xl px-3.5 py-2.5 border font-mono ${modalInput}`}
              />
            </div>

            <div>
              <label className={`block mb-1 font-bold ${modalSub}`}>Telefon No</label>
              <input
                type="tel"
                placeholder="0532 XXX XX XX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full rounded-xl px-3.5 py-2.5 border ${modalInput}`}
              />
            </div>
          </div>

          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Giriş Şifresi</label>
            <input
              type="password"
              placeholder="Belirlenmezse varsayılan '123456' atanır"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border ${modalInput}`}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="mustChangePassword"
              checked={mustChangePassword}
              onChange={(e) => setMustChangePassword(e.target.checked)}
              className="w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500 cursor-pointer"
            />
            <label htmlFor="mustChangePassword" className={`cursor-pointer font-bold select-none ${modalSub}`}>
              İlk girişte şifre değiştirmeyi zorunlu kıl (Force Change Password)
            </label>
          </div>

          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Atanacak Rol & Yetki Paketi</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border font-bold cursor-pointer ${modalInput}`}
            >
              {(customRoles && customRoles.length > 0 ? customRoles : INITIAL_CUSTOM_ROLES).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.icon || '📋'} {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Sorumlu Olduğu Şantiye</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border font-bold cursor-pointer ${modalInput}`}
            >
              <option value="Tüm Şantiyeler">🌐 Tüm Şantiyeler (Genel Erişim)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  🏢 {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className={`pt-4 border-t flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
            <button type="button" onClick={onClose} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300 border-slate-700 hover:bg-slate-800' : 'text-slate-700 border-slate-200 hover:bg-slate-100'}`}>
              İptal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#f06e5b] to-rose-600 text-white font-extrabold shadow-md hover:brightness-110 transition-all"
            >
              Kullanıcıyı Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const EditUserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingUser,
  customRoles = [],
  projects = [],
  isDarkMode = false,
  cardBg,
  textTitle,
  textSub,
  inputBg,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('SITE_MANAGER');
  const [selectedProject, setSelectedProject] = useState('Tüm Şantiyeler');

  const modalBg = cardBg && cardBg !== 'bg-slate-900' ? cardBg : (isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-2xl');
  const modalTitle = textTitle && textTitle !== 'text-slate-100' ? textTitle : (isDarkMode ? 'text-slate-100' : 'text-slate-900');
  const modalSub = textSub && textSub !== 'text-slate-400' ? textSub : (isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold');
  const modalInput = inputBg && inputBg !== 'bg-slate-800' ? inputBg : (isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900');

  useEffect(() => {
    if (editingUser) {
      setFullName(editingUser.fullName || editingUser.name || '');
      setEmail(editingUser.email || '');
      setPhone(editingUser.phone || '');
      setPassword('');

      const rawRole = (editingUser.role || editingUser.groupRole || editingUser.roleTitle || 'role-site-engineer').toString();
      const roleList = customRoles && customRoles.length > 0 ? customRoles : INITIAL_CUSTOM_ROLES;
      const matched = roleList.find(
        (r) =>
          r.id === rawRole ||
          r.name.toLowerCase() === rawRole.toLowerCase() ||
          (rawRole === 'IT_ADMIN' && r.id === 'SYSTEM_ADMIN') ||
          (rawRole === 'SITE_MANAGER' && r.id === 'role-site-manager') ||
          (rawRole === 'FIELD_ENGINEER' && r.id === 'role-site-engineer') ||
          (rawRole === 'PURCHASING' && r.id === 'role-purchasing-manager')
      );

      setSelectedRole(matched ? matched.id : rawRole);
      setSelectedProject(Array.isArray(editingUser.assignedProjects) ? editingUser.assignedProjects[0] : (editingUser.assignedProjectName || 'Tüm Şantiyeler'));
    }
  }, [editingUser, customRoles]);

  if (!isOpen || !editingUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const roleList = customRoles && customRoles.length > 0 ? customRoles : INITIAL_CUSTOM_ROLES;
    const matchedRole = roleList.find((r) => r.id === selectedRole || r.name === selectedRole);
    const groupRole = matchedRole ? matchedRole.name : selectedRole;

    onSave({
      ...editingUser,
      fullName,
      email,
      phone,
      ...(password ? { password } : {}),
      role: selectedRole,
      groupRole,
      roleTitle: groupRole,
      assignedProjects: [selectedProject],
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${modalBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-sky-600 flex items-center justify-center text-white font-black shadow-md">
              <Edit className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-black text-base ${modalTitle}`}>✏️ Kullanıcı Bilgilerini Düzenle</h3>
              <p className={`text-xs ${modalSub}`}>{editingUser.fullName} adlı kullanıcının rol, iletişim ve şifre bilgilerini güncelleyin.</p>
            </div>
          </div>
          <button onClick={onClose} className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-400' : 'hover:bg-slate-100 border-slate-200 text-slate-500'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-semibold">
          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Ad Soyad *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${modalInput}`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block mb-1 font-bold ${modalSub}`}>E-Posta Adresi *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full rounded-xl px-3.5 py-2.5 border font-mono ${modalInput}`}
              />
            </div>

            <div>
              <label className={`block mb-1 font-bold ${modalSub}`}>Telefon No</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full rounded-xl px-3.5 py-2.5 border ${modalInput}`}
              />
            </div>
          </div>

          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Yeni Şifre (Değiştirilmeyecekse boş bırakın)</label>
            <input
              type="password"
              placeholder="Yeni şifre belirlemek için girin (en az 8 karakter)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border ${modalInput}`}
            />
          </div>

          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Atanacak Rol & Yetki Paketi</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border font-bold cursor-pointer ${modalInput}`}
            >
              {(customRoles && customRoles.length > 0 ? customRoles : INITIAL_CUSTOM_ROLES).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.icon || '📋'} {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Sorumlu Olduğu Şantiye</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border font-bold cursor-pointer ${modalInput}`}
            >
              <option value="Tüm Şantiyeler">🌐 Tüm Şantiyeler (Genel Erişim)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  🏢 {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className={`pt-4 border-t flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
            <button type="button" onClick={onClose} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300 border-slate-700 hover:bg-slate-800' : 'text-slate-700 border-slate-200 hover:bg-slate-100'}`}>
              İptal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-sky-500 text-white font-extrabold shadow-md hover:bg-sky-600 transition-all"
            >
              Değişiklikleri Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ResetPasswordModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  user: any;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
}> = ({ isOpen, onClose, user, isDarkMode = false, cardBg, textTitle, textSub, inputBg }) => {
  const [newPassword, setNewPassword] = useState('Esen2026!');
  const [copied, setCopied] = useState(false);

  const modalBg = cardBg && cardBg !== 'bg-slate-900' ? cardBg : (isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-2xl');
  const modalTitle = textTitle && textTitle !== 'text-slate-100' ? textTitle : (isDarkMode ? 'text-slate-100' : 'text-slate-900');
  const modalSub = textSub && textSub !== 'text-slate-400' ? textSub : (isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold');

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-5 ${modalBg}`}>
        <div className={`flex items-center justify-between border-b pb-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center font-black">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-black text-base ${modalTitle}`}>🔑 Şifre Sıfırla</h3>
              <p className={`text-xs ${modalSub}`}>{user.fullName || user.email}</p>
            </div>
          </div>
          <button onClick={onClose} className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'border-slate-800 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:bg-slate-100'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className={`p-4 rounded-2xl border text-xs font-semibold space-y-2 ${isDarkMode ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
          <div>Geçici Giriş Şifresi Oluşturuldu:</div>
          <div className={`flex items-center justify-between p-3 rounded-xl border ${isDarkMode ? 'bg-slate-950/60 border-amber-500/30' : 'bg-white border-amber-300'}`}>
            <span className="font-mono font-black text-base text-amber-500 tracking-wider">{newPassword}</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(newPassword);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-500 text-white font-black text-[11px] hover:bg-amber-600"
            >
              {copied ? 'Kopyalandı ✓' : 'Kopyala'}
            </button>
          </div>
          <p className={`text-[11px] ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Kullanıcı sisteme ilk girişinde bu geçici şifreyi kullanarak yeni şifre belirleyebilir.
          </p>
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-amber-500 text-white font-extrabold hover:bg-amber-600 transition-all"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
};

export const ForceChangePasswordModal: React.FC<{
  isOpen: boolean;
  onSuccess: () => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
}> = ({ isOpen, onSuccess, isDarkMode = false, cardBg, textTitle, textSub, inputBg }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const modalBg = cardBg && cardBg !== 'bg-slate-900' ? cardBg : (isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-2xl');
  const modalTitle = textTitle && textTitle !== 'text-slate-100' ? textTitle : (isDarkMode ? 'text-slate-100' : 'text-slate-900');
  const modalSub = textSub && textSub !== 'text-slate-400' ? textSub : (isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold');
  const modalInput = inputBg && inputBg !== 'bg-slate-800' ? inputBg : (isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 4) {
      setError('Şifre en az 4 karakter olmalıdır.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Şifreler eşleşmiyor.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('accessToken') || '';
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

      const res = await fetch(`${apiHost}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword }),
      });

      if (res.ok) {
        onSuccess();
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.message || 'Şifre güncellenirken bir hata oluştu.');
      }
    } catch (err: any) {
      setError(err.message || 'Sunucuya bağlanılamadı.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-5 ${modalBg}`}>
        <div className="flex items-center gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center font-black">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`font-black text-base ${modalTitle}`}>🔒 Şifrenizi Değiştirin</h3>
            <p className={`text-xs ${modalSub}`}>İlk girişiniz için yeni bir şifre belirlemeniz gerekmektedir.</p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Yeni Şifre *</label>
            <input
              type="password"
              required
              placeholder="Yeni şifrenizi girin"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${modalInput}`}
            />
          </div>

          <div>
            <label className={`block mb-1 font-bold ${modalSub}`}>Yeni Şifre (Tekrar) *</label>
            <input
              type="password"
              required
              placeholder="Yeni şifrenizi tekrar girin"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${modalInput}`}
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold shadow-md hover:brightness-110 transition-all disabled:opacity-50"
            >
              {loading ? 'Güncelleniyor...' : 'Şifreyi Güncelle ve Devam Et'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
