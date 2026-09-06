'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  UserPlus,
  ShieldCheck,
  Key,
  Sliders,
  ToggleLeft,
  ToggleRight,
  Filter,
  X,
  Edit,
  Check,
  Camera,
  Clock,
  Bell,
  RotateCcw,
  CheckCircle2,
  HardHat,
  Truck,
  Plus,
  Building2,
  FileText,
  Lock,
  Shield,
  Trash2,
  Copy,
  CheckSquare,
  Square,
  Eye,
  Users,
  Package,
  ShoppingCart,
  CreditCard,
  Calendar,
  DollarSign,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  Award,
} from 'lucide-react';
import { ALL_PERMISSIONS, CustomRole, INITIAL_CUSTOM_ROLES } from '../../types/rbac';
import { ConfirmModal } from '../modals/ConfirmModal';
import { AlertModal } from '../modals/AlertModal';

interface SettingsModuleProps {
  filteredUsers?: any[];
  userSearchQuery?: string;
  setUserSearchQuery?: (q: string) => void;
  userRoleFilter?: string;
  setUserRoleFilter?: (f: any) => void;
  systemSettings?: {
    autoCarryoverEnabled: boolean;
    requireCompletionPhoto: boolean;
    overtimeMultiplier: number;
    emailNotifications: boolean;
    companyTitle?: string;
    taxOfficeNo?: string;
    kkdEquipmentTypes?: string[];
    vehicleCategories?: string[];
  };
  setSystemSettings?: (s: any) => void;
  customRoles?: CustomRole[];
  setCustomRoles?: (roles: CustomRole[]) => void;
  setShowAddUserModal?: (show: boolean) => void;
  setEditingUser?: (u: any) => void;
  setShowEditUserModal?: (show: boolean) => void;
  setUserForPasswordReset?: (u: any) => void;
  setShowResetPasswordModal?: (show: boolean) => void;
  onDeleteUser?: (u: any) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
  onUnsavedChangesChange?: (hasChanges: boolean) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  filteredUsers = [],
  userSearchQuery = '',
  setUserSearchQuery = () => {},
  userRoleFilter = 'ALL',
  setUserRoleFilter = () => {},
  systemSettings = {
    autoCarryoverEnabled: true,
    requireCompletionPhoto: false,
    overtimeMultiplier: 1.5,
    emailNotifications: true,
    companyTitle: '',
    taxOfficeNo: '',
    kkdEquipmentTypes: [],
    vehicleCategories: [],
  },
  setSystemSettings = () => {},
  customRoles = [],
  setCustomRoles = () => {},
  setShowAddUserModal = () => {},
  setEditingUser = () => {},
  setShowEditUserModal = () => {},
  setUserForPasswordReset = () => {},
  setShowResetPasswordModal = () => {},
  onDeleteUser = () => {},
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  badgeCoral = 'bg-amber-500/20 text-amber-400',
  badgeGreen = 'bg-emerald-500/20 text-emerald-400',
  badgeRose = 'bg-rose-500/20 text-rose-400',
  onUnsavedChangesChange,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'tenant' | 'users' | 'roles' | 'rules' | 'catalog'>('tenant');
  const [pendingSubTab, setPendingSubTab] = useState<'tenant' | 'users' | 'roles' | 'rules' | 'catalog' | null>(null);

  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    variant: 'danger' | 'warning' | 'emerald';
    onConfirm: () => void;
  } | null>(null);

  const [alertModalConfig, setAlertModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    variant?: 'warning' | 'error' | 'info' | 'success';
  }>({
    isOpen: false,
    title: '',
    message: '',
    variant: 'warning',
  });

  // Tenant / Abonelik & Ödeme State
  const [tenantData, setTenantData] = useState<any>(null);
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);
  const [tenantLoading, setTenantLoading] = useState(false);
  const [tenantMsg, setTenantMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [upgradeNoticePlan, setUpgradeNoticePlan] = useState<any | null>(null);

  // Form states for tenant profile
  const [companyName, setCompanyName] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');

  // Form states for Credit Card payment method
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [autoBillingEnabled, setAutoBillingEnabled] = useState(true);

  // Helper to get auth token & tenant subdomain
  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken') || localStorage.getItem('token');
  };

  const getSubdomain = () => {
    if (typeof window === 'undefined') return 'carpan-insaat';
    const host = window.location.hostname;
    if (host.includes('lvh.me')) return host.split('.')[0];
    return 'carpan-insaat';
  };

  const loadAvailablePlans = async () => {
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiHost}/api/v1/plans`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setAvailablePlans(data);
        }
      }
    } catch (e) {
      console.warn('Load plans notice:', e);
    }
  };

  // Load tenant profile & payment info from backend
  const loadTenantData = async () => {
    try {
      setTenantLoading(true);
      const token = getToken();
      if (!token) return;

      const res = await fetch('http://localhost:3001/api/v1/tenant/me', {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-tenant-subdomain': getSubdomain(),
        },
      });
      if (res.ok) {
        const data = await res.json();
        setTenantData(data);
        setCompanyName(data.name || '');
        setTaxNumber(data.taxNumber || '');
        setCompanyAddress(data.address || '');
        setCompanyPhone(data.phone || '');
        setCompanyEmail(data.email || '');
        setCardHolder(data.paymentCardHolder || '');
        setCardExpiry(data.paymentCardExpiry || '');
        setAutoBillingEnabled(data.autoBillingEnabled ?? true);
      }
    } catch (err) {
      console.error('Tenant fetch error:', err);
    } finally {
      setTenantLoading(false);
    }
  };

  useEffect(() => {
    loadTenantData();
    loadAvailablePlans();
  }, []);

  const handleSaveCompanyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setTenantMsg(null);
    try {
      const token = getToken();
      const res = await fetch('http://localhost:3001/api/v1/tenant/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'x-tenant-subdomain': getSubdomain(),
        },
        body: JSON.stringify({
          name: companyName,
          taxNumber,
          address: companyAddress,
          phone: companyPhone,
          email: companyEmail,
        }),
      });

      if (res.ok) {
        setTenantMsg({ type: 'success', text: 'Şirket bilgileri başarıyla güncellendi.' });
        loadTenantData();
      } else {
        setTenantMsg({ type: 'error', text: 'Güncelleme sırasında bir hata oluştu.' });
      }
    } catch (err: any) {
      setTenantMsg({ type: 'error', text: err.message || 'Sunucuya ulaşılamadı.' });
    }
  };

  const handleSavePaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    setTenantMsg(null);
    try {
      const token = getToken();
      const res = await fetch('http://localhost:3001/api/v1/tenant/payment-method', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'x-tenant-subdomain': getSubdomain(),
        },
        body: JSON.stringify({
          cardHolder,
          cardNumber,
          cardExpiry,
          autoBillingEnabled,
        }),
      });

      if (res.ok) {
        setTenantMsg({ type: 'success', text: 'Ödeme yöntemi ve kredi kartı bilgileri kaydedildi.' });
        setCardNumber('');
        loadTenantData();
      } else {
        setTenantMsg({ type: 'error', text: 'Kart kaydı başarısız oldu.' });
      }
    } catch (err: any) {
      setTenantMsg({ type: 'error', text: err.message || 'Hata oluştu.' });
    }
  };

  const handleSendUpgradeRequest = async (planCode: string, planName: string) => {
    try {
      const token = getToken();
      const res = await fetch('http://localhost:3001/api/v1/tenant/upgrade-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'x-tenant-subdomain': getSubdomain(),
        },
        body: JSON.stringify({ requestedPlan: planCode }),
      });

      if (res.ok) {
        setTenantMsg({
          type: 'success',
          text: `${planName} paketi yükseltme talebiniz Sistem Yöneticisine iletildi. Admin paneline bildirim gönderildi.`,
        });
      } else {
        setTenantMsg({
          type: 'error',
          text: 'Yükseltme talebi gönderilirken bir hata oluştu.',
        });
      }
    } catch (err: any) {
      setTenantMsg({
        type: 'error',
        text: err.message || 'Talebiniz iletilemedi.',
      });
    } finally {
      setUpgradeNoticePlan(null);
    }
  };

  const handlePayNow = async () => {
    setTenantMsg(null);
    const currentYear = new Date().getFullYear();
    const endOfCurrentYear = new Date(currentYear, 11, 31, 23, 59, 59, 999);
    const billingDate = tenantData?.nextBillingDate
      ? new Date(tenantData.nextBillingDate)
      : tenantData?.licenseEndDate
      ? new Date(tenantData.licenseEndDate)
      : null;

    if (billingDate && billingDate >= endOfCurrentYear) {
      setTenantMsg({
        type: 'error',
        text: `Fiyat artışı ve lisans politikamız gereğince en fazla içinde bulunduğunuz takvim yılının sonuna (31.12.${currentYear}) kadar ön ödeme yapabilirsiniz. Lisansınız cari yıl sonunu zaten kapsamaktadır.`,
      });
      return;
    }

    try {
      const token = getToken();
      const res = await fetch('http://localhost:3001/api/v1/tenant/pay-now', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'x-tenant-subdomain': getSubdomain(),
        },
      });

      const data = await res.json();
      if (res.ok) {
        setTenantMsg({ type: 'success', text: data.message || 'Ödeme alındı, lisansınız fatura gününüze uygun uzatıldı!' });
        loadTenantData();
      } else {
        setTenantMsg({ type: 'error', text: data.message || 'Ödeme işlemi başarısız.' });
      }
    } catch (err: any) {
      setTenantMsg({ type: 'error', text: err.message });
    }
  };

  // Detail Modal State for Users
  const [selectedDetailUser, setSelectedDetailUser] = useState<any | null>(null);

  // Local draft state for system settings
  const [tempSettings, setTempSettings] = useState<{
    autoCarryoverEnabled: boolean;
    requireCompletionPhoto: boolean;
    overtimeMultiplier: number;
    emailNotifications: boolean;
    companyTitle: string;
    taxOfficeNo: string;
    kkdEquipmentTypes: string[];
    vehicleCategories: string[];
    personnelTrades: string[];
    personnelDuties: string[];
    concreteClasses: string[];
    materialUnits: string[];
    procurementCategories: string[];
  }>({
    autoCarryoverEnabled: systemSettings.autoCarryoverEnabled,
    requireCompletionPhoto: systemSettings.requireCompletionPhoto,
    overtimeMultiplier: systemSettings.overtimeMultiplier,
    emailNotifications: systemSettings.emailNotifications,
    companyTitle: systemSettings.companyTitle || 'Esen İnşaat Taahhüt A.Ş.',
    taxOfficeNo: systemSettings.taxOfficeNo || 'Kadıköy VD - 3829104829',
    kkdEquipmentTypes: systemSettings.kkdEquipmentTypes || [
      'Baret (Beyaz)',
      'Baret (Sarı)',
      'Fosforlu Yelek',
      'İş Ayakkabısı (Çelik Burunlu)',
      'Emniyet Kemeri (Çift Kol)',
      'Darbe Emici Eldiven',
      'Saha Telefonu / Tablet',
      'Saha Telsizi',
      'Koruyucu Gözlük',
      'Kulak Tıkacı / Kulaklık',
      'Toz Maskesi / Solunum Koruyucu',
    ],
    vehicleCategories: systemSettings.vehicleCategories || [
      'İş Makinesi',
      'Vinç & İskele',
      'Jeneratör & Kompresör',
      'Kamyon & Nakliye',
      'Binek & Arazi Aracı',
      'Saha Taksi / Pikap',
    ],
    personnelTrades: (systemSettings as any).personnelTrades || [
      'Kalıpçı Ustası',
      'Demirci Ustası',
      'Betoncu Formen',
      'Saha Mimarı',
      'Vinç Operatörü',
      'Elektrik Ustası',
      'Tesisatçı Ustası',
      'İSG Uzmanı',
      'Saha Mühendisi',
      'Şantiye Şefi',
      'Topoğraf / Harita Müh.',
    ],
    personnelDuties: (systemSettings as any).personnelDuties || [
      'Kalıpçı Ekip Başı',
      'Demir Bağlama Ustası',
      'Beton Döküm Sorumlusu',
      'Kule Vinç Operatörü',
      'Saha Mimarı',
      'Şantiye Güvenliği',
      'İSG Saha Denetçisi',
      'Ambar & Depo Sorumlusu',
      'Elektrik & Tesisat Ustası',
      'Genel Saha İşçisi',
    ],
    concreteClasses: (systemSettings as any).concreteClasses || [
      'C25',
      'C30',
      'C35',
      'C40',
      'C50',
      'Grobeton C16',
      'Gelişmiş Özel Harç',
    ],
    materialUnits: (systemSettings as any).materialUnits || [
      'Ton',
      'm³',
      'm²',
      'Metre',
      'Adet',
      'Torba',
      'Kg',
      'Litre',
      'Set',
    ],
    procurementCategories: (systemSettings as any).procurementCategories || [
      'Hazır Beton',
      'Nervürlü İnşaat Demiri',
      'Kalıp Kerestesi & Plywood',
      'Yalıtım & Su Membranı',
      'Tesisat Boruları',
      'Elektrik Kablo & Şalt Malzemeleri',
      'Çimento & Yapı Kimyasalları',
      'Tuğla & Bims Blok',
    ],
  });

  const [newKkdInput, setNewKkdInput] = useState('');
  const [newVehicleCatInput, setNewVehicleCatInput] = useState('');
  const [newTradeInput, setNewTradeInput] = useState('');
  const [newDutyInput, setNewDutyInput] = useState('');
  const [newConcreteClassInput, setNewConcreteClassInput] = useState('');
  const [newMaterialUnitInput, setNewMaterialUnitInput] = useState('');
  const [newProcurementCatInput, setNewProcurementCatInput] = useState('');
  const [successToast, setSuccessToast] = useState('');

  // CUSTOM ROLES MANAGEMENT STATE
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<CustomRole | null>(null);
  const [roleFormName, setRoleFormName] = useState('');
  const [roleFormDesc, setRoleFormDesc] = useState('');
  const [roleFormIcon, setRoleFormIcon] = useState('📋');
  const [roleFormPermissions, setRoleFormPermissions] = useState<string[]>([]);

  useEffect(() => {
    setTempSettings({
      autoCarryoverEnabled: systemSettings.autoCarryoverEnabled,
      requireCompletionPhoto: systemSettings.requireCompletionPhoto,
      overtimeMultiplier: systemSettings.overtimeMultiplier,
      emailNotifications: systemSettings.emailNotifications,
      companyTitle: systemSettings.companyTitle || 'Esen İnşaat Taahhüt A.Ş.',
      taxOfficeNo: systemSettings.taxOfficeNo || 'Kadıköy VD - 3829104829',
      kkdEquipmentTypes: systemSettings.kkdEquipmentTypes || [
        'Baret (Beyaz)',
        'Baret (Sarı)',
        'Fosforlu Yelek',
        'İş Ayakkabısı (Çelik Burunlu)',
        'Emniyet Kemeri (Çift Kol)',
        'Darbe Emici Eldiven',
        'Saha Telefonu / Tablet',
        'Saha Telsizi',
        'Koruyucu Gözlük',
        'Kulak Tıkacı / Kulaklık',
        'Toz Maskesi / Solunum Koruyucu',
      ],
      vehicleCategories: systemSettings.vehicleCategories || [
        'İş Makinesi',
        'Vinç & İskele',
        'Jeneratör & Kompresör',
        'Kamyon & Nakliye',
        'Binek & Arazi Aracı',
        'Saha Taksi / Pikap',
      ],
      personnelTrades: (systemSettings as any).personnelTrades || [
        'Kalıpçı Ustası',
        'Demirci Ustası',
        'Betoncu Formen',
        'Saha Mimarı',
        'Vinç Operatörü',
        'Elektrik Ustası',
        'Tesisatçı Ustası',
        'İSG Uzmanı',
        'Saha Mühendisi',
        'Şantiye Şefi',
        'Topoğraf / Harita Müh.',
      ],
      personnelDuties: (systemSettings as any).personnelDuties || [
        'Kalıpçı Ekip Başı',
        'Demir Bağlama Ustası',
        'Beton Döküm Sorumlusu',
        'Kule Vinç Operatörü',
        'Saha Mimarı',
        'Şantiye Güvenliği',
        'İSG Saha Denetçisi',
        'Ambar & Depo Sorumlusu',
        'Elektrik & Tesisat Ustası',
        'Genel Saha İşçisi',
      ],
      concreteClasses: (systemSettings as any).concreteClasses || [
        'C25',
        'C30',
        'C35',
        'C40',
        'C50',
        'Grobeton C16',
        'Gelişmiş Özel Harç',
      ],
      materialUnits: (systemSettings as any).materialUnits || [
        'Ton',
        'm³',
        'm²',
        'Metre',
        'Adet',
        'Torba',
        'Kg',
        'Litre',
        'Set',
      ],
      procurementCategories: (systemSettings as any).procurementCategories || [
        'Hazır Beton',
        'Nervürlü İnşaat Demiri',
        'Kalıp Kerestesi & Plywood',
        'Yalıtım & Su Membranı',
        'Tesisat Boruları',
        'Elektrik Kablo & Şalt Malzemeleri',
        'Çimento & Yapı Kimyasalları',
        'Tuğla & Bims Blok',
      ],
    });
  }, [systemSettings]);

  const checkHasChanges = (s1: any, s2: any) => {
    if (!s1 || !s2) return false;
    const keys1 = Object.keys(s1).sort();
    const keys2 = Object.keys(s2).sort();
    if (keys1.length !== keys2.length) return true;
    for (const key of keys1) {
      if (JSON.stringify(s1[key]) !== JSON.stringify(s2[key])) {
        return true;
      }
    }
    return false;
  };

  const hasChanges = checkHasChanges(systemSettings, tempSettings);

  useEffect(() => {
    if (onUnsavedChangesChange) {
      onUnsavedChangesChange(hasChanges);
    }
  }, [hasChanges, onUnsavedChangesChange]);

  const handleSubTabClick = (targetTab: 'tenant' | 'users' | 'roles' | 'rules' | 'catalog') => {
    if (targetTab === activeSubTab) return;
    if (hasChanges) {
      setPendingSubTab(targetTab);
    } else {
      setActiveSubTab(targetTab);
    }
  };

  const handleSaveSettings = () => {
    setSystemSettings({ ...tempSettings });
    setSuccessToast('Sistem parametreleri ve dinamik katalog grupları başarıyla güncellendi!');
    setTimeout(() => setSuccessToast(''), 4000);
  };

  // Add new KKD Type to array
  const handleAddKkdType = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newKkdInput.trim();
    if (!trimmed) return;
    if (tempSettings.kkdEquipmentTypes.includes(trimmed)) return;

    const updated = {
      ...tempSettings,
      kkdEquipmentTypes: [...tempSettings.kkdEquipmentTypes, trimmed],
    };
    setTempSettings(updated);
    setSystemSettings(updated);
    setNewKkdInput('');
    setSuccessToast(`"${trimmed}" KKD çeşiti eklendi!`);
    setTimeout(() => setSuccessToast(''), 3000);
  };

  // Remove KKD Type from array
  const handleRemoveKkdType = (item: string) => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Katalog Öğesini Sil',
      message: `"${item}" tanımını katalogdan silmek istediğinize emin misiniz?`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        const updated = {
          ...tempSettings,
          kkdEquipmentTypes: tempSettings.kkdEquipmentTypes.filter((i) => i !== item),
        };
        setTempSettings(updated);
        setSystemSettings(updated);
      },
    });
  };

  // Add new Vehicle Category to array
  const handleAddVehicleCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newVehicleCatInput.trim();
    if (!trimmed) return;
    if (tempSettings.vehicleCategories.includes(trimmed)) return;

    const updated = {
      ...tempSettings,
      vehicleCategories: [...tempSettings.vehicleCategories, trimmed],
    };
    setTempSettings(updated);
    setSystemSettings(updated);
    setNewVehicleCatInput('');
    setSuccessToast(`"${trimmed}" araç/ekipman kategorisi eklendi!`);
    setTimeout(() => setSuccessToast(''), 3000);
  };

  // Remove Vehicle Category from array
  const handleRemoveVehicleCategory = (item: string) => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Katalog Öğesini Sil',
      message: `"${item}" kategorisini katalogdan silmek istediğinize emin misiniz?`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        const updated = {
          ...tempSettings,
          vehicleCategories: tempSettings.vehicleCategories.filter((i) => i !== item),
        };
        setTempSettings(updated);
        setSystemSettings(updated);
      },
    });
  };

  // Add new Personnel Trade
  const handleAddTrade = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTradeInput.trim();
    if (!trimmed) return;
    if (tempSettings.personnelTrades.includes(trimmed)) return;

    const updated = {
      ...tempSettings,
      personnelTrades: [...tempSettings.personnelTrades, trimmed],
    };
    setTempSettings(updated);
    setSystemSettings(updated);
    setNewTradeInput('');
    setSuccessToast(`"${trimmed}" meslek dalı eklendi!`);
    setTimeout(() => setSuccessToast(''), 3000);
  };

  const handleRemoveTrade = (item: string) => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Katalog Öğesini Sil',
      message: `"${item}" meslek dalını katalogdan silmek istediğinize emin misiniz?`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        const updated = {
          ...tempSettings,
          personnelTrades: tempSettings.personnelTrades.filter((i) => i !== item),
        };
        setTempSettings(updated);
        setSystemSettings(updated);
      },
    });
  };

  // Add new Personnel Duty
  const handleAddDuty = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDutyInput.trim();
    if (!trimmed) return;
    if (tempSettings.personnelDuties.includes(trimmed)) return;

    const updated = {
      ...tempSettings,
      personnelDuties: [...tempSettings.personnelDuties, trimmed],
    };
    setTempSettings(updated);
    setSystemSettings(updated);
    setNewDutyInput('');
    setSuccessToast(`"${trimmed}" görev çeşiti eklendi!`);
    setTimeout(() => setSuccessToast(''), 3000);
  };

  const handleRemoveDuty = (item: string) => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Katalog Öğesini Sil',
      message: `"${item}" görev tanımını katalogdan silmek istediğinize emin misiniz?`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        const updated = {
          ...tempSettings,
          personnelDuties: tempSettings.personnelDuties.filter((i) => i !== item),
        };
        setTempSettings(updated);
        setSystemSettings(updated);
      },
    });
  };

  // Add new Concrete Class
  const handleAddConcreteClass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newConcreteClassInput.trim();
    if (!trimmed) return;
    if (tempSettings.concreteClasses.includes(trimmed)) return;

    const updated = {
      ...tempSettings,
      concreteClasses: [...tempSettings.concreteClasses, trimmed],
    };
    setTempSettings(updated);
    setSystemSettings(updated);
    setNewConcreteClassInput('');
    setSuccessToast(`"${trimmed}" beton sınıfı eklendi!`);
    setTimeout(() => setSuccessToast(''), 3000);
  };

  const handleRemoveConcreteClass = (item: string) => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Katalog Öğesini Sil',
      message: `"${item}" beton sınıfını katalogdan silmek istediğinize emin misiniz?`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        const updated = {
          ...tempSettings,
          concreteClasses: tempSettings.concreteClasses.filter((i) => i !== item),
        };
        setTempSettings(updated);
        setSystemSettings(updated);
      },
    });
  };

  // Add new Material Unit
  const handleAddMaterialUnit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newMaterialUnitInput.trim();
    if (!trimmed) return;
    if (tempSettings.materialUnits.includes(trimmed)) return;

    const updated = {
      ...tempSettings,
      materialUnits: [...tempSettings.materialUnits, trimmed],
    };
    setTempSettings(updated);
    setSystemSettings(updated);
    setNewMaterialUnitInput('');
    setSuccessToast(`"${trimmed}" birimi eklendi!`);
    setTimeout(() => setSuccessToast(''), 3000);
  };

  const handleRemoveMaterialUnit = (item: string) => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Katalog Öğesini Sil',
      message: `"${item}" birim tanımını katalogdan silmek istediğinize emin misiniz?`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        const updated = {
          ...tempSettings,
          materialUnits: tempSettings.materialUnits.filter((i) => i !== item),
        };
        setTempSettings(updated);
        setSystemSettings(updated);
      },
    });
  };

  // Add new Procurement Category
  const handleAddProcurementCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProcurementCatInput.trim();
    if (!trimmed) return;
    if (tempSettings.procurementCategories.includes(trimmed)) return;

    const updated = {
      ...tempSettings,
      procurementCategories: [...tempSettings.procurementCategories, trimmed],
    };
    setTempSettings(updated);
    setSystemSettings(updated);
    setNewProcurementCatInput('');
    setSuccessToast(`"${trimmed}" satınalma kategorisi eklendi!`);
    setTimeout(() => setSuccessToast(''), 3000);
  };

  const handleRemoveProcurementCategory = (item: string) => {
    setConfirmModalConfig({
      isOpen: true,
      title: 'Katalog Öğesini Sil',
      message: `"${item}" satınalma kategorisini katalogdan silmek istediğinize emin misiniz?`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        const updated = {
          ...tempSettings,
          procurementCategories: tempSettings.procurementCategories.filter((i) => i !== item),
        };
        setTempSettings(updated);
        setSystemSettings(updated);
      },
    });
  };

  // Open Role Modal (New or Edit)
  const handleOpenRoleModal = (roleToEdit?: CustomRole) => {
    if (roleToEdit) {
      setEditingRole(roleToEdit);
      setRoleFormName(roleToEdit.name);
      setRoleFormDesc(roleToEdit.description);
      setRoleFormIcon(roleToEdit.icon || '📋');
      setRoleFormPermissions([...roleToEdit.permissions]);
    } else {
      setEditingRole(null);
      setRoleFormName('');
      setRoleFormDesc('');
      setRoleFormIcon('📋');
      setRoleFormPermissions(['page:procurement', 'procurement:add_bid', 'page:materials']);
    }
    setShowRoleModal(true);
  };

  // Save Role
  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleFormName.trim()) return;

    if (editingRole) {
      // Update existing role
      const updated = customRoles.map((r) =>
        r.id === editingRole.id
          ? { ...r, name: roleFormName, description: roleFormDesc, icon: roleFormIcon, permissions: roleFormPermissions }
          : r
      );
      setCustomRoles(updated);
      setSuccessToast(`"${roleFormName}" rolü ve yetkileri başarıyla güncellendi.`);
    } else {
      // Create new custom role
      const newRole: CustomRole = {
        id: `role-${Date.now()}`,
        name: roleFormName,
        description: roleFormDesc || 'Özel tanımlanmış kullanıcı yetki rolü.',
        icon: roleFormIcon,
        permissions: roleFormPermissions,
        isSystemRole: false,
      };
      setCustomRoles([...customRoles, newRole]);
      setSuccessToast(`Yeni "${roleFormName}" rolü ve yetki matrisi oluşturuldu!`);
    }

    setShowRoleModal(false);
    setTimeout(() => setSuccessToast(''), 4000);
  };

  const getAssignedUsersForRole = (role: CustomRole) => {
    return (filteredUsers || []).filter((u) => {
      if (!u) return false;
      const uRole = (u.role || '').toString().trim().toLowerCase();
      const uGroupRole = (u.groupRole || u.roleTitle || '').toString().trim().toLowerCase();
      const roleId = (role.id || '').toString().trim().toLowerCase();
      const roleName = (role.name || '').toString().trim().toLowerCase();

      // Exact match
      if (
        uRole === roleId ||
        uRole === roleName ||
        uGroupRole === roleId ||
        uGroupRole === roleName ||
        (u.customRoleId && u.customRoleId.toString().trim().toLowerCase() === roleId)
      ) {
        return true;
      }

      // Role code & title aliases matching
      if (roleId === 'system_admin' || roleName.includes('sistem yöneticisi') || roleName.includes('admin')) {
        return ['system_admin', 'it_admin', 'company_admin', 'admin', 'şirket yöneticisi (admin)'].includes(uRole) || uGroupRole.includes('admin') || uGroupRole.includes('yönetici');
      }

      if (roleId === 'role-site-manager' || roleName.includes('şantiye şefi')) {
        return ['site_manager', 'site_chief', 'role-site-manager', 'şantiye şefi'].includes(uRole) || uGroupRole.includes('şantiye şefi');
      }

      if (roleId === 'role-purchasing-manager' || roleName.includes('satınalma müdürü')) {
        return ['purchasing_manager', 'purchasing', 'role-purchasing-manager', 'satınalma müdürü'].includes(uRole) || uGroupRole.includes('satınalma müdürü');
      }

      if (roleId === 'role-site-engineer' || roleName.includes('saha mühendisi') || roleName.includes('saha personeli')) {
        return ['field_engineer', 'field_worker', 'role-site-engineer', 'saha mühendisi', 'saha personeli'].includes(uRole) || uGroupRole.includes('saha mühendisi') || uGroupRole.includes('saha personeli');
      }

      if (roleId === 'role-architect' || roleName.includes('şantiye mimarı')) {
        return ['architect', 'role-architect', 'şantiye mimarı'].includes(uRole) || uGroupRole.includes('mimar');
      }

      if (roleId === 'role-purchasing-staff' || roleName.includes('satınalma personeli')) {
        return ['purchasing_staff', 'role-purchasing-staff', 'satınalma personeli'].includes(uRole) || uGroupRole.includes('satınalma personeli');
      }

      if (roleId === 'role-hse-officer' || roleName.includes('isg uzmanı')) {
        return ['hse_officer', 'hse', 'role-hse-officer', 'isg uzmanı'].includes(uRole) || uGroupRole.includes('isg');
      }

      return false;
    });
  };

  // Delete Role
  const handleDeleteRole = (roleId: string) => {
    const roleObj = customRoles.find((r) => r.id === roleId);
    if (!roleObj) return;

    if (roleObj.isSystemRole) {
      setAlertModalConfig({
        isOpen: true,
        title: 'Sistem Rolü Silinemez',
        message: 'Sistem rollerinin silinmesine izin verilmez.',
        variant: 'warning',
      });
      return;
    }

    const assignedUsers = getAssignedUsersForRole(roleObj);

    if (assignedUsers.length > 0) {
      setAlertModalConfig({
        isOpen: true,
        title: 'Rol Silinemez',
        message: `Bu role ${assignedUsers.length} kullanıcı bağlı olduğu için silinemez. Lütfen önce bu kullanıcıların rolünü değiştirin.`,
        variant: 'warning',
      });
      return;
    }

    setConfirmModalConfig({
      isOpen: true,
      title: 'Rolü Sil',
      message: `"${roleObj.name}" rolünü ve yetki matrisini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        setCustomRoles(customRoles.filter((r) => r.id !== roleId));
        setSuccessToast(`"${roleObj.name}" rolü başarıyla silindi.`);
        setTimeout(() => setSuccessToast(''), 4000);
      },
    });
  };

  // Confirm Delete User
  const handleConfirmDeleteUser = (u: any) => {
    if (!u) return;
    setConfirmModalConfig({
      isOpen: true,
      title: 'Kullanıcıyı Sil',
      message: `"${u.fullName || u.email || 'Seçilen'}" kullanıcısını sistemden silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`,
      confirmText: 'Evet, Sil',
      variant: 'danger',
      onConfirm: () => {
        onDeleteUser(u);
      },
    });
  };

  // Toggle single permission checkbox
  const handleTogglePermission = (permKey: string) => {
    if (roleFormPermissions.includes(permKey)) {
      setRoleFormPermissions(roleFormPermissions.filter((k) => k !== permKey));
    } else {
      setRoleFormPermissions([...roleFormPermissions, permKey]);
    }
  };

  // Toggle all permissions for a category
  const handleToggleCategoryPermissions = (categoryPerms: string[]) => {
    const allSelected = categoryPerms.every((k) => roleFormPermissions.includes(k));
    if (allSelected) {
      setRoleFormPermissions(roleFormPermissions.filter((k) => !categoryPerms.includes(k)));
    } else {
      const merged = Array.from(new Set([...roleFormPermissions, ...categoryPerms]));
      setRoleFormPermissions(merged);
    }
  };

  // Group ALL_PERMISSIONS by Category
  const permissionCategories = Array.from(new Set(ALL_PERMISSIONS.map((p) => p.category)));

  const renderRoleBadge = (roleStr: string) => {
    const matchedRole = customRoles.find(
      (cr) => cr.name.toLowerCase() === (roleStr || '').toLowerCase() || cr.id === roleStr
    );
    const customIcon = matchedRole?.icon;

    if (customIcon) {
      return (
        <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/30 text-[10px] font-black flex items-center gap-1.5 w-fit">
          <span>{customIcon}</span>
          <span>{roleStr}</span>
        </span>
      );
    }

    const r = (roleStr || '').toLowerCase();

    if (r.includes('admin') || r.includes('yönetici') || r.includes('it')) {
      return (
        <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-[#f06e5b] border border-rose-500/30 text-[10px] font-black flex items-center gap-1.5 w-fit">
          <span>👑</span>
          <span>{roleStr}</span>
        </span>
      );
    }
    if (r.includes('şantiye şefi') || r.includes('saha şefi')) {
      return (
        <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-black flex items-center gap-1.5 w-fit">
          <span>👷</span>
          <span>{roleStr}</span>
        </span>
      );
    }
    if (r.includes('mühendis') || r.includes('mimar')) {
      return (
        <span className="px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 text-[10px] font-black flex items-center gap-1.5 w-fit">
          <span>📐</span>
          <span>{roleStr}</span>
        </span>
      );
    }
    if (r.includes('satınalma') || r.includes('ihale')) {
      return (
        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-black flex items-center gap-1.5 w-fit">
          <span>🛒</span>
          <span>{roleStr}</span>
        </span>
      );
    }
    if (r.includes('isg') || r.includes('güvenlik')) {
      return (
        <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-[10px] font-black flex items-center gap-1.5 w-fit">
          <span>🦺</span>
          <span>{roleStr}</span>
        </span>
      );
    }

    return (
      <span className="px-2.5 py-1 rounded-full bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/30 text-[10px] font-bold flex items-center gap-1.5 w-fit">
        <span>📋</span>
        <span>{roleStr}</span>
      </span>
    );
  };

  const cardSubBg = isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200/80';

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <Settings className="w-5 h-5 text-[#f06e5b]" />
            <span>Sistem, Rol & Yetki Tanımları ve Parametre Ayarları</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Kullanıcı özel rollerini hazırlayın, modül ve aksiyon bazlı yetkileri dağıtın ve sistem kurallarını yönetin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeSubTab === 'users' && (
            <button
              onClick={() => setShowAddUserModal(true)}
              className="bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2 shadow-md shadow-rose-500/20 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Yeni Kullanıcı Tanımla</span>
            </button>
          )}

          {activeSubTab === 'roles' && (
            <button
              onClick={() => handleOpenRoleModal()}
              className="bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2 shadow-md shadow-rose-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Özel Rol Tanımla</span>
            </button>
          )}

          {(activeSubTab === 'rules' || activeSubTab === 'catalog') && (
            <button
              onClick={handleSaveSettings}
              disabled={!hasChanges}
              className={`font-extrabold text-xs px-4 py-2 rounded-xl flex items-center gap-2 transition-all ${
                hasChanges
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:opacity-95 text-white shadow-lg shadow-emerald-500/20 animate-pulse cursor-pointer'
                  : 'bg-slate-800/80 text-slate-400 border border-slate-700/60 opacity-60 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{hasChanges ? 'Değişiklikleri Kaydet' : 'Değişiklik Yok (Güncel)'}</span>
            </button>
          )}

          <span className="px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 text-xs font-extrabold flex items-center gap-1.5 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Dinamik RBAC Yönetimi</span>
          </span>
        </div>
      </div>

      {/* TOAST NOTIFICATION FOR SUCCESSFUL SAVE */}
      {successToast && (
        <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-between text-xs font-bold shadow-lg animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast('')} className="hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SUB TABS HEADER */}
      <div className={`p-3 border-b flex items-center gap-2 flex-wrap ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
        <button
          onClick={() => handleSubTabClick('tenant')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'tenant'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>🏢 Şirket & Abonelik / Ödeme</span>
        </button>

        <button
          onClick={() => handleSubTabClick('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'users'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Kullanıcı Hesapları ({filteredUsers.length})</span>
        </button>

        <button
          onClick={() => handleSubTabClick('roles')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'roles'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>🔐 Rol & Yetki Tanımları (Custom RBAC)</span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-mono font-black">
            {customRoles.length} Rol
          </span>
        </button>

        <button
          onClick={() => handleSubTabClick('catalog')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'catalog'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>🗂️ Sistem Tanımlamaları & Kataloglar</span>
        </button>

        <button
          onClick={() => handleSubTabClick('rules')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'rules'
              ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-md shadow-rose-500/20'
              : isDarkMode
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200 font-extrabold'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>⚙️ İş Kuralları & Devir Parametreleri</span>
        </button>
      </div>

      {/* SUB TAB 0: TENANT PROFILE & SUBSCRIPTION PAYMENT */}
      {activeSubTab === 'tenant' && (
        <div className="p-6 space-y-6">
          {/* ACTION NOTIFICATION MESSAGE */}
          {tenantMsg && (
            <div
              className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs font-bold ${
                tenantMsg.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}
            >
              <div className="flex items-center gap-2">
                {tenantMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                <span>{tenantMsg.text}</span>
              </div>
              <button onClick={() => setTenantMsg(null)} className="hover:opacity-80">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* GRACE PERIOD / STATUS WARNING BANNER */}
          {tenantData?.status === 'PAST_DUE' && (
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-amber-500">⚠️ Son Ödeme Tarihiniz Geçti (7 Günlük Tolerans Süresindesiniz)</h4>
                <p className={`text-xs ${textSub}`}>
                  Ödemeniz zamanında alınamadı. Sisteminiz <strong>7 Günlük Tolerans (Grace Period)</strong> sürecine alınmıştır.
                  Bu süreçte her gün otomatik çekim denenecektir. Ödeme alındığında lisansınız 30 gün uzatılmak yerine, sanki zamanında ödenmiş gibi
                  her ayın <strong>{tenantData?.billingCycleDay || 30}. gününe</strong> sabitlenmiş fatura döngünüze göre güncellenecektir.
                  <br />
                  Tolerans Bitiş Tarihi: <span className="font-mono font-bold text-amber-400">{tenantData?.gracePeriodEndDate ? new Date(tenantData.gracePeriodEndDate).toLocaleDateString('tr-TR') : '7 Gün Sonra'}</span>
                </p>
              </div>
            </div>
          )}

          {tenantData?.status === 'SUSPENDED' && (
            <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-rose-500">🔴 Sisteminiz Dondurulmuştur</h4>
                <p className={`text-xs ${textSub}`}>
                  7 günlük tolerans süresi içinde ödeme çekilemediği için hesabınız dondurulmuştur.
                  <strong> Verileriniz kesinlikle silinmemiştir</strong> ve güvendedir.
                  Sistemi tekrar aktif hale getirmek için lütfen geçerli bir ödeme yöntemi girerek anında ödeme yapın.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* COLUMN 1: COMPANY PROFILE FORM */}
            <div className={`p-6 rounded-2xl border space-y-5 ${cardBg}`}>
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                <Building2 className="w-5 h-5 text-[#f06e5b]" />
                <div>
                  <h3 className={`text-base font-black ${textTitle}`}>Şirket & Kurumsal Bilgiler</h3>
                  <p className={`text-xs ${textSub}`}>Şirket unvanı, iletişim ve vergi detaylarınızı yönetin.</p>
                </div>
              </div>

              <form onSubmit={handleSaveCompanyProfile} className="space-y-4">
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Şirket Unvanı / Firma İsmi</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#f06e5b] ${inputBg} ${textTitle}`}
                    placeholder="Ör: Örnek İnşaat A.Ş."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Vergi Dairesi / No</label>
                    <input
                      type="text"
                      value={taxNumber}
                      onChange={(e) => setTaxNumber(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#f06e5b] ${inputBg} ${textTitle}`}
                      placeholder="Kadıköy VD - 1234567890"
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Telefon</label>
                    <input
                      type="text"
                      value={companyPhone}
                      onChange={(e) => setCompanyPhone(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#f06e5b] ${inputBg} ${textTitle}`}
                      placeholder="+90 532 000 0000"
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Kurumsal E-posta</label>
                  <input
                    type="email"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#f06e5b] ${inputBg} ${textTitle}`}
                    placeholder="info@carpaninsaat.com"
                  />
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Firma Adresi</label>
                  <textarea
                    rows={3}
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#f06e5b] ${inputBg} ${textTitle}`}
                    placeholder="Merkez Mah. İnşaat Cad. No:1 Kadıköy / İstanbul"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white shadow-lg shadow-rose-500/20 hover:opacity-95 transition-all flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Şirket Bilgilerini Kaydet</span>
                  </button>
                </div>
              </form>
            </div>

            {/* COLUMN 2: SUBSCRIPTION & PAYMENT METHOD */}
            <div className="space-y-6">
              {/* CURRENT SUBSCRIPTION CARD */}
              <div className={`p-6 rounded-2xl border space-y-4 ${cardBg}`}>
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <div>
                      <h3 className={`text-base font-black ${textTitle}`}>Abonelik & Lisans Durumu</h3>
                      <p className={`text-xs ${textSub}`}>Parasınız ödediğiniz sürece sisteminiz kesintisiz aktif kalır.</p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                      tenantData?.status === 'ACTIVE'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : tenantData?.status === 'PAST_DUE'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {tenantData?.status === 'ACTIVE'
                      ? '● AKTİF'
                      : tenantData?.status === 'PAST_DUE'
                      ? '⚠️ TOLERANS SÜRESİ'
                      : '🔴 DONDURULDU'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Mevcut Paket</span>
                    <p className="text-sm font-black text-white">{tenantData?.plan || 'TRIAL'}</p>
                    <p className="text-[11px] text-slate-400">{tenantData?.maxProjectsAllowed || 1} Şantiye Limiti</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Aylık Ücret (MRR)</span>
                    <p className="text-sm font-black text-emerald-400">
                      ₺{(tenantData?.mrr || 0).toLocaleString('tr-TR')} / ay
                    </p>
                    <p className="text-[11px] text-slate-400">Sabit Fatura Günü: Her Ayın {tenantData?.billingCycleDay || 30}. Günü</p>
                  </div>
                </div>

                {(() => {
                  const currentYear = new Date().getFullYear();
                  const endOfCurrentYear = new Date(currentYear, 11, 31, 23, 59, 59);
                  const billingDate = tenantData?.nextBillingDate
                    ? new Date(tenantData.nextBillingDate)
                    : tenantData?.licenseEndDate
                    ? new Date(tenantData.licenseEndDate)
                    : null;
                  const isYearEndReached = billingDate ? billingDate >= endOfCurrentYear : false;

                  return (
                    <div className="space-y-2">
                      <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-400 block">Bir Sonraki Fatura Tarihi:</span>
                          <span className="font-mono font-black text-slate-200">
                            {billingDate ? billingDate.toLocaleDateString('tr-TR') : 'Belirtilmemiş'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handlePayNow}
                          disabled={isYearEndReached}
                          className={`px-4 py-2 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 shadow-md ${
                            isYearEndReached
                              ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-emerald-500/20 cursor-pointer'
                          }`}
                          title={
                            isYearEndReached
                              ? `En fazla cari yıl sonuna (31.12.${currentYear}) kadar ödeme kabul edilmektedir.`
                              : 'Aboneliği 1 ay uzat'
                          }
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{isYearEndReached ? `Cari Yıl Ödendi (31.12.${currentYear})` : 'Şimdi Ödeme Yap / Yenile'}</span>
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-400 font-medium px-1 flex items-center gap-1.5">
                        <span className="text-amber-400 text-xs">ℹ️</span>
                        <span>
                          Fiyat artış politikaları gereği abonelikler en fazla içinde bulunulan takvim yılının sonuna (31.12.{currentYear}) kadar ön ödenebilir.
                        </span>
                      </p>
                    </div>
                  );
                })()}

                {/* PLAN UPGRADE OPTIONS */}
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-slate-300 mb-2.5">Abonelik Paketini Yükselt:</h4>
                  {(() => {
                    const planPrices: Record<string, number> = { TRIAL: 0, STARTER: 2990, PROFESSIONAL: 5990, ENTERPRISE: 12990 };
                    const currentPlanCode = (tenantData?.plan || 'TRIAL').toUpperCase();

                    const currentPlanObj = availablePlans.find((p) => p.code === currentPlanCode);
                    const currentPrice = currentPlanObj ? currentPlanObj.monthlyPrice : (planPrices[currentPlanCode] || 0);

                    const displayPlans = availablePlans.length > 0 ? availablePlans : [
                      { id: 'p1', name: 'Starter', code: 'STARTER', monthlyPrice: 2990, maxProjects: 3, maxUsers: 5 },
                      { id: 'p2', name: 'Professional', code: 'PROFESSIONAL', monthlyPrice: 5990, maxProjects: 10, maxUsers: 25 },
                      { id: 'p3', name: 'Enterprise', code: 'ENTERPRISE', monthlyPrice: 12990, maxProjects: 999, maxUsers: 999 },
                    ];

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {displayPlans.map((plan) => {
                          const isCurrent = currentPlanCode === plan.code;
                          const isDowngrade = plan.monthlyPrice < currentPrice;

                          return (
                            <button
                              key={plan.id || plan.code}
                              type="button"
                              disabled={isCurrent || isDowngrade}
                              onClick={() => !isCurrent && !isDowngrade && setUpgradeNoticePlan(plan)}
                              className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                                isCurrent
                                  ? 'border-emerald-500 bg-emerald-500/10 cursor-default shadow-md shadow-emerald-500/10'
                                  : isDowngrade
                                  ? 'border-slate-800/50 bg-slate-900/40 opacity-40 cursor-not-allowed'
                                  : 'border-slate-800 hover:border-slate-700 bg-slate-800/30 hover:bg-slate-800/60'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-black text-white block tracking-wide uppercase">{plan.name}</span>
                                  {isCurrent && (
                                    <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">Mevcut</span>
                                  )}
                                  {isDowngrade && (
                                    <span className="text-[9px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">Alt Paket</span>
                                  )}
                                </div>

                                <span className="text-sm font-black text-emerald-400 block mt-1.5">
                                  ₺{(plan.monthlyPrice || 0).toLocaleString('tr-TR')} / ay
                                </span>

                                <div className="mt-2 text-[10px] text-slate-300 font-semibold space-y-0.5">
                                  <div>🏗️ <strong>{plan.maxProjects >= 999 ? 'Sınırsız' : plan.maxProjects}</strong> Şantiye Limiti</div>
                                  <div>👥 <strong>{plan.maxUsers >= 999 ? 'Sınırsız' : plan.maxUsers}</strong> Kullanıcı Limiti</div>
                                </div>
                              </div>

                              {plan.badgeTag && !isCurrent && !isDowngrade && (
                                <span className="mt-2.5 text-[9px] font-extrabold text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded-full w-fit">
                                  {plan.badgeTag}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* PAYMENT METHOD / CREDIT CARD FORM */}
              <div className={`p-6 rounded-2xl border space-y-4 ${cardBg}`}>
                <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                  <CreditCard className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className={`text-base font-black ${textTitle}`}>Otomatik Ödeme & Kredi Kartı Bilgileri</h3>
                    <p className={`text-xs ${textSub}`}>Fatura günü sistem kartınızdan otomatik çekim yapar.</p>
                  </div>
                </div>

                <form onSubmit={handleSavePaymentMethod} className="space-y-4">
                  {tenantData?.paymentCardMasked && (
                    <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[11px] text-indigo-300 font-bold block">Kayıtlı Ödeme Kartınız:</span>
                        <span className="font-mono font-black text-indigo-200 text-sm">{tenantData.paymentCardMasked}</span>
                      </div>
                      <span className="text-[11px] font-mono text-indigo-300">SKT: {tenantData.paymentCardExpiry || '12/28'}</span>
                    </div>
                  )}

                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Kart Üzerindeki İsim</label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      required
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${inputBg} ${textTitle}`}
                      placeholder="Ör: Ahmet Yılmaz"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>Kredi Kartı Numarası</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="**** **** **** 4242"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${inputBg} ${textTitle}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${textSub}`}>SKT (AA/YY)</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="12/28"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${inputBg} ${textTitle}`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoBillingEnabled}
                        onChange={(e) => setAutoBillingEnabled(e.target.checked)}
                        className="w-4 h-4 rounded text-[#f06e5b] focus:ring-[#f06e5b]"
                      />
                      <span className="text-xs font-bold text-slate-300">Otomatik Ödemeyi Aktif Tut</span>
                    </label>

                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Kart Bilgilerini Kaydet</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 1: USERS LIST */}
      {activeSubTab === 'users' && (
        <div>
          {/* SEARCH & FILTERS FOR USERS */}
          <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
            <div className="relative w-full md:w-80">
              <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="İsim, e-posta veya ünvan ara..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
              />
              {userSearchQuery && (
                <button
                  onClick={() => setUserSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
              >
                <option value="ALL">🌐 Tüm Rol Görevleri</option>
                {customRoles.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider text-slate-400 ${isDarkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50'}`}>
                  <th className="p-4">Kullanıcı Adı & Soyadı</th>
                  <th className="p-4">E-Posta & İletişim</th>
                  <th className="p-4">Atanan Rol & Yetkiler</th>
                  <th className="p-4">Sorumlu Şantiye</th>
                  <th className="p-4">Durum</th>
                  <th className="p-4 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs ${isDarkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 font-semibold">
                      Aramanıza uygun kullanıcı kaydı bulunamadı.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const userName = u.fullName || u.name || 'İsimsiz Kullanıcı';
                    const roleList = customRoles && customRoles.length > 0 ? customRoles : INITIAL_CUSTOM_ROLES;
                    const matchedRole = roleList.find(
                      (cr: any) =>
                        cr.id === u.role ||
                        cr.name.toLowerCase() === (u.role || '').toLowerCase() ||
                        cr.id === u.groupRole ||
                        cr.name.toLowerCase() === (u.groupRole || '').toLowerCase() ||
                        cr.id === u.roleTitle ||
                        cr.name.toLowerCase() === (u.roleTitle || '').toLowerCase()
                    );
                    const roleDisplayName = matchedRole ? matchedRole.name : (u.groupRole && u.groupRole !== 'Saha Personeli' ? u.groupRole : (u.roleTitle || u.role || 'Saha Personeli'));
                    const assignedProjectStr = Array.isArray(u.assignedProjects) ? u.assignedProjects.join(', ') : (u.assignedProjectName || u.assignedProject || 'Tüm Şantiyeler');

                    return (
                      <tr key={u.id} className={`hover:bg-slate-500/5 transition-colors ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                        <td className="p-4 font-bold flex items-center gap-3">
                          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#e85442] flex items-center justify-center text-white font-black text-sm shadow-md">
                            {userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className={textTitle}>{userName}</div>
                            <div className={`text-[10px] ${textSub}`}>{roleDisplayName}</div>
                          </div>
                        </td>

                        <td className={`p-4 font-mono ${textTitle}`}>
                          <div>{u.email}</div>
                          {u.phone && <div className={`text-[10px] font-sans ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>{u.phone}</div>}
                        </td>

                        <td className="p-4 font-bold">
                          {renderRoleBadge(roleDisplayName)}
                        </td>

                        <td className={`p-4 font-semibold ${textSub}`}>
                          {assignedProjectStr}
                        </td>

                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-black text-[10px]">
                            ✅ AKTİF HESAP
                          </span>
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedDetailUser(u)}
                              className="p-1.5 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-400 hover:text-sky-300 transition-colors"
                              title="👁️ Detaylar ve İşlemler"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                setEditingUser(u);
                                setShowEditUserModal(true);
                              }}
                              className="p-1.5 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                              title="Rol ve Bilgileri Düzenle"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                setUserForPasswordReset(u);
                                setShowResetPasswordModal(true);
                              }}
                              className="p-1.5 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-500 transition-colors"
                              title="Şifre Sıfırla"
                            >
                              <Key className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleConfirmDeleteUser(u)}
                              className="p-1.5 rounded-xl border hover:bg-rose-500/10 text-rose-500 hover:text-rose-400 border-rose-500/20 transition-colors"
                              title="Kullanıcıyı Sil"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB TAB 2: CUSTOM RBAC ROLES & PERMISSIONS MATRIX */}
      {activeSubTab === 'roles' && (
        <div className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-indigo-500/10 border border-indigo-500/20 p-5 rounded-2xl">
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm text-indigo-400 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Kendi Özel Rollerinizi Hazırlayın (Esnek Yetkilendirme)</span>
              </h4>
              <p className="text-xs text-slate-300">
                Örneğin: <b>Satınalma Personeli</b> rolüne sadece teklif girme yetkisi verip teklif onaylama yetkisini kaldırabilirsiniz. <b>Satınalma Müdürü</b> rolü ise onaylayabilir.
              </p>
            </div>

            <button
              onClick={() => handleOpenRoleModal()}
              className="px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-extrabold text-xs rounded-xl shadow-lg hover:opacity-90 transition-all shrink-0 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Rol & Yetkiler Oluştur</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {customRoles.map((role) => {
              const assignedUsersCount = getAssignedUsersForRole(role).length;

              return (
                <div key={role.id} className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${cardSubBg}`}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className={`font-black text-base flex items-center gap-2 ${textTitle}`}>
                        <span className="text-lg">{role.icon || '📋'}</span>
                        <span>{role.name}</span>
                      </h4>
                      {role.isSystemRole && (
                        <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 border border-rose-500/20 font-black text-[9px] uppercase">
                          SİSTEM ROLÜ
                        </span>
                      )}
                    </div>

                    <p className={`text-xs ${textSub} min-h-[36px]`}>{role.description}</p>

                    <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-800/40">
                      <span className="text-slate-400 font-semibold">Atanmış Yetki Sayısı:</span>
                      <span className="font-mono font-bold text-indigo-400">{role.permissions.length} / {ALL_PERMISSIONS.length} Yetki</span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold">Kullanan Çalışanlar:</span>
                      <span className="font-mono font-bold text-emerald-400">{assignedUsersCount} Kullanıcı</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/40 flex items-center justify-between">
                    <button
                      onClick={() => handleOpenRoleModal(role)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white font-extrabold text-xs transition-all flex items-center gap-1.5"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Yetkileri Düzenle</span>
                    </button>

                    {!role.isSystemRole && (
                      <button
                        onClick={() => handleDeleteRole(role.id)}
                        className="p-1.5 rounded-xl border border-rose-500/20 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition-colors"
                        title="Rolü Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB TAB 3: KKD, VEHICLE & ALL CATALOG PARAMETERS */}
      {activeSubTab === 'catalog' && (
        <div className="p-6 space-y-8">

          {/* 1. PERSONEL MESLEK & UZMANLIK GRUPLARI */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <div>
              <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Users className="w-5 h-5 text-[#f06e5b]" />
                <span>Personel Meslek & Uzmanlık Grupları</span>
              </h4>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                Saha personel kayıtlarında ve puantaj cetvelinde seçilen meslek/unvan kategorileri. İstediğiniz mesleği ekleyin veya silin.
              </p>
            </div>

            <form onSubmit={handleAddTrade} className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: Asansör & Yürüyen Merdiven Teknisyeni"
                value={newTradeInput}
                onChange={(e) => setNewTradeInput(e.target.value)}
                className={`flex-1 text-xs rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#f06e5b] hover:opacity-90 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Meslek Ekle</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {tempSettings.personnelTrades.map((trade, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-[#f06e5b] border border-rose-500/20 text-xs font-bold flex items-center gap-2"
                >
                  <span>👤 {trade}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTrade(trade)}
                    className="text-rose-500/60 hover:text-rose-600 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* 1.B SAHA PERSONEL GÖREV & SORUMLULUK ÇEŞİTLERİ */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <div>
              <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <FileText className="w-5 h-5 text-amber-500" />
                <span>Saha Personel Görev & Sorumluluk Çeşitleri</span>
              </h4>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                Saha çalışanlarının atanacağı zorunlu görev ve sorumluluk tanımları (Kalıpçı Ekip Başı, Beton Döküm Sorumlusu vb.).
              </p>
            </div>

            <form onSubmit={handleAddDuty} className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: Gece Vardiyası Saha Çavuşu"
                value={newDutyInput}
                onChange={(e) => setNewDutyInput(e.target.value)}
                className={`flex-1 text-xs rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Görev Ekle</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {tempSettings.personnelDuties.map((duty, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-bold flex items-center gap-2"
                >
                  <span>📋 {duty}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveDuty(duty)}
                    className="text-amber-500/60 hover:text-rose-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* 2. VEHICLE CATEGORIES */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <div>
              <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Truck className="w-5 h-5 text-indigo-500" />
                <span>İş Makinesi & Ekipman Parkı Kategorileri</span>
              </h4>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                Ekipman modülünde ve araç ekleme formunda seçilen araç çeşiti ve ekipman kategorileri.
              </p>
            </div>

            <form onSubmit={handleAddVehicleCategory} className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: Beton Santrali & Mikser Filosu"
                value={newVehicleCatInput}
                onChange={(e) => setNewVehicleCatInput(e.target.value)}
                className={`flex-1 text-xs rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Kategori Ekle</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {tempSettings.vehicleCategories.map((cat, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-bold flex items-center gap-2"
                >
                  <span>🚜 {cat}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveVehicleCategory(cat)}
                    className="text-indigo-400/60 hover:text-rose-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* 3. CONCRETE CLASSES */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <div>
              <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Building2 className="w-5 h-5 text-emerald-500" />
                <span>Beton Sınıfı & Harç Çeşitleri</span>
              </h4>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                Beton döküm fişlerinde ve santral sipariş formlarında listelenen hazır beton sınıfları (C25, C30, C35...).
              </p>
            </div>

            <form onSubmit={handleAddConcreteClass} className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: C60 / High Performance Concrete"
                value={newConcreteClassInput}
                onChange={(e) => setNewConcreteClassInput(e.target.value)}
                className={`flex-1 text-xs rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Beton Sınıfı Ekle</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {tempSettings.concreteClasses.map((cls, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold flex items-center gap-2"
                >
                  <span>🧱 {cls}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveConcreteClass(cls)}
                    className="text-emerald-400/60 hover:text-rose-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* 4. MATERIAL MEASUREMENT UNITS */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <div>
              <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Package className="w-5 h-5 text-sky-500" />
                <span>Malzeme & Metraj Ölçü Birimleri</span>
              </h4>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                Stok taleplerinde, şantiye pozlarında ve hakediş birimlerinde seçilen ölçü birimleri (Ton, m³, m², Adet...).
              </p>
            </div>

            <form onSubmit={handleAddMaterialUnit} className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: Palet veya Plaka"
                value={newMaterialUnitInput}
                onChange={(e) => setNewMaterialUnitInput(e.target.value)}
                className={`flex-1 text-xs rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Birim Ekle</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {tempSettings.materialUnits.map((u, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold flex items-center gap-2"
                >
                  <span>📏 {u}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveMaterialUnit(u)}
                    className="text-sky-400/60 hover:text-rose-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* 5. PROCUREMENT & RFQ MATERIAL CATEGORIES */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <div>
              <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <ShoppingCart className="w-5 h-5 text-indigo-500" />
                <span>Satınalma & İhale Malzeme Kategorileri</span>
              </h4>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                Satınalma ihalelerinde (RFQ) ve malzeme taleplerinde seçilen ana ürün/malzeme kategorileri.
              </p>
            </div>

            <form onSubmit={handleAddProcurementCategory} className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: Elektrik Kablo & Şalt Malzemeleri"
                value={newProcurementCatInput}
                onChange={(e) => setNewProcurementCatInput(e.target.value)}
                className={`flex-1 text-xs rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Kategori Ekle</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {tempSettings.procurementCategories.map((cat, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-bold flex items-center gap-2"
                >
                  <span>🛒 {cat}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveProcurementCategory(cat)}
                    className="text-indigo-400/60 hover:text-rose-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* 5. KKD EQUIPMENT TYPES */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <div>
              <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <HardHat className="w-5 h-5 text-amber-500" />
                <span>Dinamik Kişisel Koruyucu Donanım (KKD) Çeşitleri</span>
              </h4>
              <p className={`text-xs mt-0.5 ${textSub}`}>
                İSG Modülünde çalışanlara zimmetlenen KKD ekipman seçeneklerini ekleyin veya silin.
              </p>
            </div>

            <form onSubmit={handleAddKkdType} className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: Yüksek Gerilim İzolasyon Eldiveni"
                value={newKkdInput}
                onChange={(e) => setNewKkdInput(e.target.value)}
                className={`flex-1 text-xs rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>KKD Tipi Ekle</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {tempSettings.kkdEquipmentTypes.map((item, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-bold flex items-center gap-2"
                >
                  <span>🦺 {item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveKkdType(item)}
                    className="text-amber-500/60 hover:text-rose-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* SUB TAB 4: AUTOMATIC RULES & SYSTEM PARAMETERS */}
      {activeSubTab === 'rules' && (
        <div className="p-6 space-y-6">
          {/* 1. MESAİ & PUANTAJ HESAPLAMA PARAMETRELERİ */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
              <Clock className="w-5 h-5 text-[#f06e5b]" />
              <span>Fazla Mesai & Puantaj Katsayısı Ayarları</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-800/40 space-y-2">
                <label className={`block font-extrabold text-xs ${textTitle}`}>
                  Fazla Mesai Saatlik Ücret Katsayısı (Mesai Çarpanı)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    step="0.1"
                    min="1.0"
                    max="3.0"
                    value={tempSettings.overtimeMultiplier}
                    onChange={(e) => setTempSettings({ ...tempSettings, overtimeMultiplier: parseFloat(e.target.value) || 1.5 })}
                    className={`w-32 text-sm rounded-xl px-3.5 py-2 border font-mono font-bold ${inputBg}`}
                  />
                  <span className="text-xs font-bold text-[#f06e5b] bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20">
                    × {tempSettings.overtimeMultiplier} Katı Ücret
                  </span>
                </div>
                <p className={`text-[11px] ${textSub}`}>
                  Normal çalışma saatlerini aşan fazla mesai sürelerinde puantaj hakedişine uygulanacak saatlik katsayı (varsayılan: 1.5 katı).
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-800/40 space-y-2">
                <label className={`block font-extrabold text-xs ${textTitle}`}>
                  E-Posta & Sistem İkaz Bildirimleri
                </label>
                <div className="flex items-center justify-between pt-1">
                  <span className={`text-xs font-bold ${textSub}`}>
                    {tempSettings.emailNotifications ? '🔔 Otomatik Bildirimler Aktif' : '🔕 Bildirimler Kapalı'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTempSettings({ ...tempSettings, emailNotifications: !tempSettings.emailNotifications })}
                    className="text-2xl text-[#f06e5b]"
                  >
                    {tempSettings.emailNotifications ? <ToggleRight className="w-8 h-8 text-[#f06e5b]" /> : <ToggleLeft className="w-8 h-8 text-slate-500" />}
                  </button>
                </div>
                <p className={`text-[11px] ${textSub}`}>
                  İhale davetleri, hakediş onayları ve devir ikazlarının yönetici e-postalarına gönderilmesini sağlar.
                </p>
              </div>
            </div>
          </div>

          {/* 2. ŞİRKET TİCARİ & FATURA BİLGİLERİ */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <h4 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
              <Building2 className="w-5 h-5 text-indigo-500" />
              <span>Şirket Ticari Unvanı & Resmi Fatura Bilgileri</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block mb-1 font-bold text-xs ${textSub}`}>Firma Ticari Unvanı</label>
                <input
                  type="text"
                  value={tempSettings.companyTitle}
                  onChange={(e) => setTempSettings({ ...tempSettings, companyTitle: e.target.value })}
                  placeholder="Esen İnşaat Taahhüt A.Ş."
                  className={`w-full text-xs rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold text-xs ${textSub}`}>Vergi Dairesi & Vergi Numarası</label>
                <input
                  type="text"
                  value={tempSettings.taxOfficeNo}
                  onChange={(e) => setTempSettings({ ...tempSettings, taxOfficeNo: e.target.value })}
                  placeholder="Kadıköy VD - 3829104829"
                  className={`w-full text-xs rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                />
              </div>
            </div>
          </div>

          {/* 3. ŞANTİYE OTOMASYON & DEVİR AYARLARI */}
          <div className={`p-6 rounded-2xl border space-y-4 ${cardSubBg}`}>
            <h4 className={`font-extrabold text-base ${textTitle}`}>⚙️ Şantiye Otomasyon & Devir Ayarları</h4>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-800/40">
                <div>
                  <div className={`font-extrabold text-xs ${textTitle}`}>Tamamlanmayan İşleri Otomatik Ertesi Güne Devret</div>
                  <div className={`text-[11px] ${textSub}`}>Gece 00:00'da tamamlanmayan saha görevleri status='CARRIED_OVER' olarak taşınır.</div>
                </div>

                <button
                  type="button"
                  onClick={() => setTempSettings({ ...tempSettings, autoCarryoverEnabled: !tempSettings.autoCarryoverEnabled })}
                  className="text-2xl text-[#f06e5b]"
                >
                  {tempSettings.autoCarryoverEnabled ? <ToggleRight className="w-8 h-8 text-[#f06e5b]" /> : <ToggleLeft className="w-8 h-8 text-slate-500" />}
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-800/40">
                <div>
                  <div className={`font-extrabold text-xs ${textTitle}`}>İş Tamamlama İçin Fotoğraf Zorunluluğu</div>
                  <div className={`text-[11px] ${textSub}`}>Görev 'Tamamlandı' işaretlenirken sahadan imalat fotoğrafı yüklenmesini şart koşar.</div>
                </div>

                <button
                  type="button"
                  onClick={() => setTempSettings({ ...tempSettings, requireCompletionPhoto: !tempSettings.requireCompletionPhoto })}
                  className="text-2xl text-[#f06e5b]"
                >
                  {tempSettings.requireCompletionPhoto ? <ToggleRight className="w-8 h-8 text-[#f06e5b]" /> : <ToggleLeft className="w-8 h-8 text-slate-500" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: CUSTOM ROLE CREATION & PERMISSION CHECKBOX MATRIX */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className={`rounded-3xl border w-full max-w-3xl overflow-hidden shadow-2xl my-8 ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-black shadow-md">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>
                    {editingRole ? `Rolü Düzenle: ${editingRole.name}` : '➕ Yeni Özel Rol & Yetki Tanımla'}
                  </h3>
                  <p className={`text-xs ${textSub}`}>
                    Modüller üzerindeki erişim ve özel buton aksiyon yetkilerini kutucuklarla işaretleyin.
                  </p>
                </div>
              </div>

              <button onClick={() => setShowRoleModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Rol Adı</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Satınalma Personeli, Şantiye Mühendisi..."
                    value={roleFormName}
                    onChange={(e) => setRoleFormName(e.target.value)}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Rol Açıklaması</label>
                  <input
                    type="text"
                    placeholder="Örn: Teklif girebilir fakat ihale onaylama yetkisi yoktur."
                    value={roleFormDesc}
                    onChange={(e) => setRoleFormDesc(e.target.value)}
                    className={`w-full rounded-xl px-3.5 py-2.5 border ${inputBg}`}
                  />
                </div>
              </div>

              {/* ROLE ICON PICKER */}
              <div>
                <label className={`block mb-1.5 font-extrabold ${textTitle}`}>Rol Rozet İkonu (Sembol)</label>
                <div className="flex items-center gap-2 flex-wrap p-3 rounded-2xl border border-slate-800/40 bg-slate-900/40">
                  {['🛒', '👑', '🏗️', '📐', '🦺', '💰', '🚜', '📦', '📋', '👔', '👷', '🛡️', '⚡', '📊'].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setRoleFormIcon(emoji)}
                      className={`w-9 h-9 rounded-xl border text-base flex items-center justify-center transition-all ${
                        roleFormIcon === emoji
                          ? 'bg-indigo-500/20 border-indigo-500 scale-110 shadow-md ring-2 ring-indigo-500/50'
                          : 'border-slate-800/60 hover:bg-slate-800/60 opacity-75'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                  <span className="text-xs font-mono font-bold text-indigo-400 ml-2">
                    Seçili: {roleFormIcon}
                  </span>
                </div>
              </div>

              {/* PERMISSION CHECKBOX MATRIX BY MODULE CATEGORIES */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between border-b border-slate-800/40 pb-2">
                  <span className={`font-black text-sm ${textTitle}`}>Modül ve Aksiyon Yetkileri Matrisi</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRoleFormPermissions(ALL_PERMISSIONS.map((p) => p.key))}
                      className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 font-extrabold text-[11px] hover:bg-indigo-500/20"
                    >
                      Tümünü Seç
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoleFormPermissions([])}
                      className="px-2.5 py-1 rounded-lg bg-slate-500/10 text-slate-400 font-extrabold text-[11px] hover:bg-slate-500/20"
                    >
                      Temizle
                    </button>
                  </div>
                </div>

                {permissionCategories.map((cat, catIdx) => {
                  const catPerms = ALL_PERMISSIONS.filter((p) => p.category === cat);
                  const catPermKeys = catPerms.map((p) => p.key);
                  const isCatAllSelected = catPermKeys.every((k) => roleFormPermissions.includes(k));

                  return (
                    <div key={catIdx} className={`p-4 rounded-2xl border space-y-3 ${cardSubBg}`}>
                      <div className="flex items-center justify-between">
                        <h5 className="font-extrabold text-xs text-indigo-400 flex items-center gap-1.5">
                          <span>{cat}</span>
                        </h5>

                        <button
                          type="button"
                          onClick={() => handleToggleCategoryPermissions(catPermKeys)}
                          className="text-[10px] font-bold text-slate-400 hover:text-indigo-400"
                        >
                          {isCatAllSelected ? 'Kategori Seçimini Kaldır' : 'Kategorideki Tümünü Seç'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {catPerms.map((perm) => {
                          const isChecked = roleFormPermissions.includes(perm.key);
                          const isPagePerm = perm.key.startsWith('page:');

                          return (
                            <label
                              key={perm.key}
                              className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                                isChecked
                                  ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-300'
                                  : 'bg-slate-900/20 border-slate-800 text-slate-400 hover:border-slate-700'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleTogglePermission(perm.key)}
                                className="mt-0.5 rounded border-slate-700 text-indigo-500 focus:ring-indigo-500"
                              />

                              <div>
                                <div className={`font-extrabold text-xs ${isChecked ? 'text-indigo-400' : textTitle}`}>
                                  {isPagePerm ? `🌐 ${perm.name}` : `⚡ ${perm.name}`}
                                </div>
                                <div className="text-[10px] text-slate-400 font-normal leading-tight mt-0.5">
                                  {perm.description}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-800/40 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}
                >
                  İptal
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-extrabold shadow-md hover:opacity-90 transition-all"
                >
                  Rol ve Yetkileri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KULLANICI HESAP DETAYLARI & AKSİYONLAR */}
      {selectedDetailUser && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl space-y-6 ${cardBg}`}>
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#e85442] text-white flex items-center justify-center font-black text-xl shadow-md">
                  {(selectedDetailUser.fullName || selectedDetailUser.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className={`font-black text-lg ${textTitle}`}>
                    {selectedDetailUser.fullName || selectedDetailUser.name || 'İsimsiz Kullanıcı'}
                  </h4>
                  <p className="text-xs text-slate-400 font-semibold">
                    {(() => {
                      const rList = customRoles && customRoles.length > 0 ? customRoles : INITIAL_CUSTOM_ROLES;
                      const m = rList.find((cr: any) => cr.id === selectedDetailUser.role || cr.name === selectedDetailUser.role || cr.id === selectedDetailUser.groupRole || cr.name === selectedDetailUser.groupRole);
                      return m ? m.name : (selectedDetailUser.groupRole || selectedDetailUser.roleTitle || selectedDetailUser.role || 'Saha Personeli');
                    })()}
                  </p>
                </div>
              </div>

              <button onClick={() => setSelectedDetailUser(null)} className="p-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-900/50 border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">E-Posta Adresi</span>
                  <span className="font-mono font-bold text-slate-200">{selectedDetailUser.email}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Telefon İletişim</span>
                  <span className="font-bold text-slate-200">{selectedDetailUser.phone || 'Girilmemiş'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Sorumlu Olduğu Şantiye</span>
                  <span className="font-bold text-emerald-400">
                    {Array.isArray(selectedDetailUser.assignedProjects) ? selectedDetailUser.assignedProjects.join(', ') : (selectedDetailUser.assignedProjectName || 'Tüm Şantiyeler')}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Hesap Durumu</span>
                  <span className="font-bold text-emerald-400">✅ AKTİF HESAP</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    const u = selectedDetailUser;
                    setSelectedDetailUser(null);
                    setEditingUser(u);
                    setShowEditUserModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 hover:bg-slate-700 transition-all"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>✏️ Kullanıcı Bilgilerini Düzenle</span>
                </button>

                <button
                  onClick={() => {
                    const u = selectedDetailUser;
                    setSelectedDetailUser(null);
                    setUserForPasswordReset(u);
                    setShowResetPasswordModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-500/20 transition-all"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>🔑 Şifre Sıfırla</span>
                </button>

                <button
                  onClick={() => {
                    const u = selectedDetailUser;
                    setSelectedDetailUser(null);
                    handleConfirmDeleteUser(u);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold text-xs flex items-center gap-1.5 hover:bg-rose-500/20 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>🗑️ Kullanıcıyı Sil</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: UPGRADE SUBSCRIPTION NOTICE */}
      {upgradeNoticePlan && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-5 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-black shadow-md">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>
                    Paket Yükseltme Bilgilendirmesi
                  </h3>
                  <p className={`text-xs ${textSub}`}>
                    {upgradeNoticePlan.name} Paketi (₺{(upgradeNoticePlan.monthlyPrice || 0).toLocaleString('tr-TR')} / ay)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setUpgradeNoticePlan(null)}
                className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 space-y-2">
                <p className="font-bold flex items-center gap-1.5 text-amber-400">
                  <span>⚠️ Canlı Ödeme Altyapısı Entegrasyon Aşamasındadır</span>
                </p>
                <p className="text-[11px] leading-relaxed text-amber-200/90">
                  Kredi kartı ile doğrudan online ödeme ve anında otomatik paket yükseltme altyapısı canlıya geçiş sürecinde entegre edilecektir.
                </p>
              </div>

              <p className={`${textSub} leading-relaxed`}>
                Mevcut paketinizi <strong className={textTitle}>{upgradeNoticePlan.name}</strong> seviyesine yükseltmek, şantiye ve kullanıcı limitlerinizi artırmak veya özel lisans koşulları tanımlatmak için lütfen <strong>Platform Yöneticiniz (Super Admin)</strong> ile iletişime geçiniz.
              </p>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleSendUpgradeRequest(upgradeNoticePlan.code, upgradeNoticePlan.name)}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Yöneticiye Yükseltme Talebi Gönder</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: UNSAVED CHANGES PRE-TAB SWITCH WARNING */}
      {pendingSubTab && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg} animate-in fade-in zoom-in-95 duration-150`}>
            <div className={`p-5 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-extrabold shadow-md">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>
                    Kaydedilmemiş Değişiklikler Var
                  </h3>
                  <p className={`text-xs ${textSub}`}>
                    Yapılan ayar değişiklikleri henüz kaydedilmedi.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPendingSubTab(null)}
                className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className={`${textSub} leading-relaxed font-medium`}>
                Sistem parametrelerinde veya katalog gruplarında yaptığınız değişiklikleri kaydetmeden başka bir sekmeye geçmek üzeresiniz. Lütfen devam etmeden önce yapmak istediğiniz işlemi seçin:
              </p>

              <div className="pt-2 flex flex-col gap-2 font-extrabold">
                <button
                  type="button"
                  onClick={() => {
                    handleSaveSettings();
                    setActiveSubTab(pendingSubTab);
                    setPendingSubTab(null);
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:opacity-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <Check className="w-4 h-4" />
                  <span>Değişiklikleri Kaydet & Sekmeye Geç</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTempSettings((prev) => ({
                      ...prev,
                      autoCarryoverEnabled: systemSettings.autoCarryoverEnabled ?? true,
                      requireCompletionPhoto: systemSettings.requireCompletionPhoto ?? false,
                      overtimeMultiplier: systemSettings.overtimeMultiplier ?? 1.5,
                      emailNotifications: systemSettings.emailNotifications ?? true,
                      companyTitle: systemSettings.companyTitle || prev.companyTitle,
                      taxOfficeNo: systemSettings.taxOfficeNo || prev.taxOfficeNo,
                      kkdEquipmentTypes: systemSettings.kkdEquipmentTypes || prev.kkdEquipmentTypes,
                      vehicleCategories: systemSettings.vehicleCategories || prev.vehicleCategories,
                    }));
                    setActiveSubTab(pendingSubTab);
                    setPendingSubTab(null);
                  }}
                  className="w-full py-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Kaydetmeden Devam Et (Değişiklikleri İptal Et)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPendingSubTab(null)}
                  className={`w-full py-2.5 rounded-2xl border ${isDarkMode ? 'border-slate-800 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-700 hover:bg-slate-100'} transition-all`}
                >
                  Vazgeç (Bu Sekmede Kal)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        config={confirmModalConfig}
        onClose={() => setConfirmModalConfig(null)}
        isDarkMode={isDarkMode}
      />

      <AlertModal
        isOpen={alertModalConfig.isOpen}
        onClose={() => setAlertModalConfig((prev) => ({ ...prev, isOpen: false }))}
        title={alertModalConfig.title}
        message={alertModalConfig.message}
        variant={alertModalConfig.variant}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};
