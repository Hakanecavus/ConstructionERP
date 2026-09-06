'use client';

import React, { useState, useEffect } from 'react';
import {
  Truck,
  Wrench,
  Clock,
  Plus,
  Filter,
  X,
  Printer,
  FileSpreadsheet,
  Eye,
  Calendar,
  AlertCircle,
  Fuel,
  Building2,
  DollarSign,
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Sliders,
  TrendingUp,
  Edit,
  Trash2,
  RotateCcw,
  Paperclip,
  UploadCloud,
  FileCheck,
  Download,
  ExternalLink,
} from 'lucide-react';
import { exportToCSV, exportToPDFPrint } from '../../utils/exportUtils';
import { getTodayIsoString } from '../../utils/dateUtils';
import { PartySelectDropdown } from '../common/PartySelectDropdown';
import { CustomRole, hasPermission } from '../../types/rbac';
import { AlertModal } from '../modals/AlertModal';

export interface EquipmentItem {
  id: string;
  name: string;
  category: 'İş Makinesi' | 'Jeneratör & Kompresör' | 'Vinç & İskele' | 'Kamyon & Nakliye' | 'Binek & Arazi Aracı';
  projectId: string;
  projectName: string;
  plateOrSerial: string;
  ownership: 'COMPANY_OWNED' | 'RENTAL';
  supplierName?: string;
  rentalType?: 'HOURLY' | 'DAILY' | 'MONTHLY';
  rentalRate?: number;
  rentalStartDate?: string;
  rentalEndDate?: string;
  fuelPolicy?: 'INCLUDED' | 'EXCLUDED';
  currentHours: number;
  dailyFuelLiters: number;
  assignedOperator: string;
  nextMaintenanceDate: string;
  status: 'ACTIVE' | 'MAINTENANCE' | 'IDLE' | 'RENTAL_EXPIRED';
  isCancelled?: boolean;
  documentName?: string;
  documentUrl?: string;
}

interface EquipmentModuleProps {
  equipments?: EquipmentItem[];
  projects?: any[];
  vehicleCategories?: string[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  currentUserRole?: string;
  customRoles?: CustomRole[];
  handleAddEquipment?: (equipment: EquipmentItem) => void;
  handleUpdateEquipment?: (equipment: EquipmentItem) => void;
  handleUpdateEquipmentHours?: (id: string, newHours: number, fuelLiters: number) => void;
  handleSoftDeleteEquipment?: (id: string) => void;
  handleRestoreEquipment?: (id: string) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
}

const INITIAL_EQUIPMENTS: EquipmentItem[] = [];

export const EquipmentModule: React.FC<EquipmentModuleProps> = ({
  equipments: propEquipments = [],
  projects = [],
  vehicleCategories = [
    'İş Makinesi',
    'Vinç & İskele',
    'Jeneratör & Kompresör',
    'Kamyon & Nakliye',
    'Binek & Arazi Aracı',
    'Saha Taksi / Pikap',
  ],
  selectedProjectId = 'ALL',
  activeSelectedProjectName = 'Tüm Projeler',
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  handleAddEquipment = () => {},
  handleUpdateEquipment = () => {},
  handleUpdateEquipmentHours = () => {},
  handleSoftDeleteEquipment = () => {},
  handleRestoreEquipment = () => {},
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  badgeCoral = 'bg-amber-500/20 text-amber-400',
  badgeGreen = 'bg-emerald-500/20 text-emerald-400',
  badgeRose = 'bg-rose-500/20 text-rose-400',
}) => {
  const [localEquipments, setLocalEquipments] = useState<EquipmentItem[]>(() => {
    if (propEquipments && propEquipments.length > 0) return propEquipments;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_equipments');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_equipments', JSON.stringify(localEquipments));
    }
  }, [localEquipments]);

  const [subTab, setSubTab] = useState<'PARK' | 'RENTALS' | 'MAINTENANCE'>('PARK');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [ownershipFilter, setOwnershipFilter] = useState('ALL');
  const [showCancelled, setShowCancelled] = useState(false);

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

  const [showAddEquipmentModal, setShowAddEquipmentModal] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<EquipmentItem | null>(null);

  const [showUpdateHoursModal, setShowUpdateHoursModal] = useState(false);
  const [selectedEquipmentForHours, setSelectedEquipmentForHours] = useState<EquipmentItem | null>(null);
  const [selectedEquipmentDetail, setSelectedEquipmentDetail] = useState<EquipmentItem | null>(null);
  const [selectedDocPreview, setSelectedDocPreview] = useState<{ name: string; url: string; equipmentName: string } | null>(null);

  const handleDocFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fakeUrl = URL.createObjectURL(file);
      setNewEqData({
        ...newEqData,
        documentName: file.name,
        documentUrl: fakeUrl,
      });
    }
  };

  const getOneMonthFutureIsoString = () => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
  };

  const [newEqData, setNewEqData] = useState<Partial<EquipmentItem>>({
    name: '',
    category: 'İş Makinesi',
    projectId: projects[0]?.id || 'proj-1',
    plateOrSerial: '',
    ownership: 'RENTAL',
    supplierName: 'Borusan Cat Kiralama A.Ş.',
    rentalType: 'HOURLY',
    rentalRate: 1500,
    rentalStartDate: typeof window !== 'undefined' ? getTodayIsoString() : '2026-09-06',
    rentalEndDate: typeof window !== 'undefined' ? getOneMonthFutureIsoString() : '2026-10-06',
    fuelPolicy: 'EXCLUDED',
    currentHours: 1250,
    dailyFuelLiters: 140,
    assignedOperator: 'Mustafa Usta',
    nextMaintenanceDate: '2026-09-15',
  });

  const [hoursInput, setHoursInput] = useState<number>(0);
  const [fuelInput, setFuelInput] = useState<number>(0);

  const filteredEquipments = localEquipments.filter((eq) => {
    const matchCancelled = showCancelled ? true : !eq.isCancelled;
    const matchProject = selectedProjectId === 'ALL' || eq.projectId === selectedProjectId;
    const matchCat = categoryFilter === 'ALL' || eq.category === categoryFilter;
    const matchOwner =
      ownershipFilter === 'ALL' ||
      (ownershipFilter === 'RENTAL' && eq.ownership === 'RENTAL') ||
      (ownershipFilter === 'COMPANY_OWNED' && eq.ownership === 'COMPANY_OWNED');

    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      eq.name.toLowerCase().includes(q) ||
      eq.plateOrSerial.toLowerCase().includes(q) ||
      (eq.supplierName && eq.supplierName.toLowerCase().includes(q)) ||
      eq.assignedOperator.toLowerCase().includes(q);

    return matchCancelled && matchProject && matchCat && matchOwner && matchQuery;
  });

  const rentalEquipments = filteredEquipments.filter((eq) => eq.ownership === 'RENTAL');

  const handleEquipmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEqData.name || !newEqData.plateOrSerial) return;

    const todayIso = getTodayIsoString();
    if (newEqData.ownership === 'RENTAL') {
      if (newEqData.rentalEndDate && newEqData.rentalEndDate < todayIso) {
        setAlertModalConfig({
          isOpen: true,
          title: 'Geçersiz Kira Bitiş Tarihi',
          message: `Kira bitiş tarihi geçmiş bir tarih (${newEqData.rentalEndDate}) olamaz. Lütfen bugün (${todayIso}) veya ileri bir tarih seçiniz.`,
          variant: 'warning',
        });
        return;
      }
      if (newEqData.rentalStartDate && newEqData.rentalEndDate && newEqData.rentalEndDate < newEqData.rentalStartDate) {
        setAlertModalConfig({
          isOpen: true,
          title: 'Geçersiz Kira Bitiş Tarihi',
          message: `Kira bitiş tarihi (${newEqData.rentalEndDate}), kira başlangıç tarihinden (${newEqData.rentalStartDate}) önce olamaz.`,
          variant: 'warning',
        });
        return;
      }
    }

    const targetProj = projects.find((p) => p.id === newEqData.projectId) || projects[0] || { id: 'proj-1', name: 'Maslak Towers Projesi' };

    if (editingEquipment) {
      const updated: EquipmentItem = {
        ...editingEquipment,
        name: newEqData.name || editingEquipment.name,
        category: (newEqData.category as any) || editingEquipment.category,
        projectId: targetProj.id,
        projectName: targetProj.name,
        plateOrSerial: newEqData.plateOrSerial || editingEquipment.plateOrSerial,
        ownership: (newEqData.ownership as any) || editingEquipment.ownership,
        supplierName: newEqData.ownership === 'RENTAL' ? newEqData.supplierName : undefined,
        rentalType: newEqData.ownership === 'RENTAL' ? (newEqData.rentalType as any) : undefined,
        rentalRate: newEqData.ownership === 'RENTAL' ? Number(newEqData.rentalRate) || 0 : undefined,
        rentalStartDate: newEqData.ownership === 'RENTAL' ? newEqData.rentalStartDate : undefined,
        rentalEndDate: newEqData.ownership === 'RENTAL' ? newEqData.rentalEndDate : undefined,
        fuelPolicy: newEqData.ownership === 'RENTAL' ? (newEqData.fuelPolicy as any) : undefined,
        currentHours: Number(newEqData.currentHours) || editingEquipment.currentHours,
        assignedOperator: newEqData.assignedOperator || editingEquipment.assignedOperator,
      };
      setLocalEquipments((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      handleUpdateEquipment(updated);
      setEditingEquipment(null);
    } else {
      const created: EquipmentItem = {
        id: `eq-${Date.now()}`,
        name: newEqData.name,
        category: newEqData.category || 'İş Makinesi',
        projectId: targetProj.id,
        projectName: targetProj.name,
        plateOrSerial: newEqData.plateOrSerial,
        ownership: newEqData.ownership || 'RENTAL',
        supplierName: newEqData.ownership === 'RENTAL' ? newEqData.supplierName || 'Kiralama Tedarikçisi' : undefined,
        rentalType: newEqData.ownership === 'RENTAL' ? newEqData.rentalType || 'DAILY' : undefined,
        rentalRate: newEqData.ownership === 'RENTAL' ? Number(newEqData.rentalRate) || 0 : undefined,
        rentalStartDate: newEqData.ownership === 'RENTAL' ? newEqData.rentalStartDate : undefined,
        rentalEndDate: newEqData.ownership === 'RENTAL' ? newEqData.rentalEndDate : undefined,
        fuelPolicy: newEqData.ownership === 'RENTAL' ? newEqData.fuelPolicy || 'EXCLUDED' : undefined,
        currentHours: Number(newEqData.currentHours) || 0,
        dailyFuelLiters: Number(newEqData.dailyFuelLiters) || 0,
        assignedOperator: newEqData.assignedOperator || 'Operatör Atanmadı',
        nextMaintenanceDate: newEqData.nextMaintenanceDate || '2026-09-30',
        status: 'ACTIVE',
        isCancelled: false,
      };
      setLocalEquipments((prev) => [created, ...prev]);
      handleAddEquipment(created);
    }
    setShowAddEquipmentModal(false);
  };

  const openEditEquipmentModal = (eq: EquipmentItem) => {
    setEditingEquipment(eq);
    setNewEqData({
      name: eq.name,
      category: eq.category,
      projectId: eq.projectId,
      plateOrSerial: eq.plateOrSerial,
      ownership: eq.ownership,
      supplierName: eq.supplierName,
      rentalType: eq.rentalType,
      rentalRate: eq.rentalRate,
      rentalStartDate: eq.rentalStartDate,
      rentalEndDate: eq.rentalEndDate,
      fuelPolicy: eq.fuelPolicy,
      currentHours: eq.currentHours,
      assignedOperator: eq.assignedOperator,
    });
    setShowAddEquipmentModal(true);
  };

  // Submit Hours Update Form
  const handleHoursSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEquipmentForHours) return;

    handleUpdateEquipmentHours(selectedEquipmentForHours.id, hoursInput, fuelInput);
    setShowUpdateHoursModal(false);
  };

  const openHoursModal = (eq: EquipmentItem) => {
    setSelectedEquipmentForHours(eq);
    setHoursInput(eq.currentHours);
    setFuelInput(eq.dailyFuelLiters);
    setShowUpdateHoursModal(true);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Makine / Ekipman', 'Plaka / Seri No', 'Kategori', 'Mülkiyet Tipi', 'Şantiye', 'Kiralayan Firma', 'Sayaç (Saat)', 'Günlük Yakıt (L)', 'Operatör', 'Durum'];
    const rows = filteredEquipments.map((eq) => [
      eq.name,
      eq.plateOrSerial,
      eq.category,
      eq.ownership === 'RENTAL' ? 'Kiralık' : 'Özsermaye',
      eq.projectName,
      eq.supplierName || '-',
      eq.currentHours,
      eq.dailyFuelLiters,
      eq.assignedOperator,
      eq.status === 'ACTIVE' ? 'Aktif Sahada' : eq.status === 'MAINTENANCE' ? 'Bakımda' : 'Kira Bitti / Pasif',
    ]);
    exportToCSV('Makine_Ekipman_Kiralik_Filo_Raporu', headers, rows);
  };

  // Export PDF
  const handleExportPDF = () => {
    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Ekipman / Makine</th>
            <th>Plaka / Seri No</th>
            <th>Mülkiyet Tipi</th>
            <th>Kiralayan Tedarikçi</th>
            <th>Şantiye</th>
            <th>Sayaç (Saat)</th>
            <th>Yakıt (Litre)</th>
            <th>Operatör</th>
          </tr>
        </thead>
        <tbody>
          ${filteredEquipments
            .map(
              (eq) => `
            <tr>
              <td><b>${eq.name}</b></td>
              <td>${eq.plateOrSerial}</td>
              <td>${eq.ownership === 'RENTAL' ? '🏷️ KIRALIK' : '🏢 ÖZSERMAYE'}</td>
              <td>${eq.supplierName || '-'}</td>
              <td>${eq.projectName}</td>
              <td>${eq.currentHours} Saat</td>
              <td>${eq.dailyFuelLiters} L/gün</td>
              <td>${eq.assignedOperator}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;
    exportToPDFPrint('Şantiye Makine & Kiralık Ekipman Parkı Raporu', htmlTable);
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <Truck className="w-5 h-5 text-emerald-500" />
            <span>Makine, İş Makinesi & Kiralık Araç Parkı Yönetimi</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            {selectedProjectId === 'ALL'
              ? 'Tüm şantiyelerdeki özsermaye ve kiralık iş makineleri, günlük çalışma saatleri, yakıt tüketimleri ve kiralama sözleşme takibi.'
              : `${activeSelectedProjectName || 'Seçili Şantiye'} şantiyesine ait makine ve kiralık filo parkı.`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {hasPermission(currentUserRole || '', 'equipment:edit', customRoles) && (
            <button
              onClick={() => {
                setEditingEquipment(null);
                setNewEqData({
                  name: '',
                  category: 'İş Makinesi',
                  projectId: projects[0]?.id || 'proj-1',
                  plateOrSerial: '',
                  ownership: 'RENTAL',
                  supplierName: 'Borusan Cat Kiralama A.Ş.',
                  rentalType: 'HOURLY',
                  rentalRate: 1500,
                  rentalStartDate: getTodayIsoString(),
                  rentalEndDate: getOneMonthFutureIsoString(),
                  fuelPolicy: 'EXCLUDED',
                  currentHours: 1250,
                  dailyFuelLiters: 140,
                  assignedOperator: 'Mustafa Usta',
                  nextMaintenanceDate: '2026-09-15',
                });
                setShowAddEquipmentModal(true);
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Makine & Kiralık Araç Ekle</span>
            </button>
          )}

          <div className="flex items-center gap-1">
            <button
              onClick={handleExportCSV}
              className={`p-2 rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
              }`}
              title="Excel (.csv) Olarak İndir"
            >
              <FileSpreadsheet className="w-4 h-4" />
            </button>

            <button
              onClick={handleExportPDF}
              className={`p-2 rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
              }`}
              title="PDF / Yazdır"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* SUB-TABS NAVIGATION */}
      <div className={`px-6 pt-4 border-b flex items-center justify-between gap-6 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="flex items-center gap-6">
          <button
            onClick={() => setSubTab('PARK')}
            className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
              subTab === 'PARK'
                ? 'border-emerald-500 text-emerald-500'
                : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>🚜 Tüm Araç & Makine Parkı</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              {filteredEquipments.length}
            </span>
          </button>

          <button
            onClick={() => setSubTab('RENTALS')}
            className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
              subTab === 'RENTALS'
                ? 'border-emerald-500 text-emerald-500'
                : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>📑 Kiralık Araç Sözleşmeleri</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30">
              {rentalEquipments.length}
            </span>
          </button>

          <button
            onClick={() => setSubTab('MAINTENANCE')}
            className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
              subTab === 'MAINTENANCE'
                ? 'border-emerald-500 text-emerald-500'
                : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>🛠️ Periyodik Bakım & Kira Bitiş Takvimi</span>
          </button>
        </div>

        {/* SHOW CANCELLED / SOFT DELETED TOGGLE */}
        <button
          onClick={() => setShowCancelled(!showCancelled)}
          className={`mb-3 text-[11px] font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
            showCancelled
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              : isDarkMode
              ? 'border-slate-700 text-slate-400 hover:text-slate-200'
              : 'border-slate-300 text-slate-600 hover:text-slate-900'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{showCancelled ? 'Silinen Kayıtları Gizle' : 'Silinen Kayıtları Göster'}</span>
        </button>
      </div>

      {/* SEARCH & FILTERS TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-96">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Makine adı, plaka/seri no, kiralayan firma veya operatör ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={ownershipFilter}
            onChange={(e) => setOwnershipFilter(e.target.value)}
            className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
          >
            <option value="ALL">🌐 Tüm Mülkiyet Tipleri</option>
            <option value="RENTAL">🏷️ Kiralık Araçlar</option>
            <option value="COMPANY_OWNED">🏢 Özsermaye (Şirket Malı)</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
          >
            <option value="ALL">🚜 Tüm Kategoriler</option>
            {vehicleCategories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* SUB-TAB 1: TÜM ARAÇ & MAKİNE PARK TABLOSU */}
      {subTab === 'PARK' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="p-4">Ekipman / Makine Adı</th>
                <th className="p-4">Plaka / Seri No</th>
                <th className="p-4">Mülkiyet Tipi</th>
                <th className="p-4">Şantiye Adı</th>
                <th className="p-4">Sayaç (Çalışma Saati)</th>
                <th className="p-4">Günlük Yakıt (Litre)</th>
                <th className="p-4">Zimmetli Operatör</th>
                <th className="p-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredEquipments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun makine/ekipman kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredEquipments.map((eq) => (
                  <tr key={eq.id} className={`transition-colors ${eq.isCancelled ? 'opacity-50 bg-rose-500/5' : isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className={`p-4 font-bold ${textTitle} ${eq.isCancelled ? 'line-through' : ''}`}>
                      <div className="flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{eq.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium">{eq.category}</div>
                    </td>
                    <td className="p-4 font-mono font-extrabold text-rose-500 whitespace-nowrap">
                      {eq.plateOrSerial}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {eq.isCancelled ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-500 text-[10px] font-bold line-through">
                          🗑️ Silindi (Soft Delete)
                        </span>
                      ) : eq.ownership === 'RENTAL' ? (
                        <span className="px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 text-[10px] font-black">
                          🏷️ KIRALIK ({eq.supplierName || 'Tedarikçi'})
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                          🏢 ÖZSERMAYE
                        </span>
                      )}
                    </td>
                    <td className={`p-4 font-semibold ${textSub}`}>{eq.projectName}</td>
                    <td className="p-4 font-mono font-black text-sm text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      ⏱️ {eq.currentHours.toLocaleString('tr-TR')} Saat
                    </td>
                    <td className="p-4 font-mono text-xs font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                      ⛽ {eq.dailyFuelLiters} L/gün
                    </td>
                    <td className={`p-4 font-bold ${textTitle} whitespace-nowrap`}>
                      👤 {eq.assignedOperator}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedEquipmentDetail(eq)}
                          className={`p-1.5 rounded-xl border transition-colors ${
                            isDarkMode ? 'bg-slate-800 border-slate-700 text-sky-400 hover:bg-slate-700' : 'bg-sky-50 border-sky-300 text-sky-700 hover:bg-sky-100'
                          }`}
                          title="Ekipman ve Kiralama Detaylarını Görüntüle"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {!eq.isCancelled && (
                          <button
                            onClick={() => openHoursModal(eq)}
                            className={`p-1.5 rounded-xl border transition-colors ${
                              isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                            }`}
                            title="Günlük Çalışma Saati & Yakıt Girişi Yap"
                          >
                            <Clock className="w-4 h-4" />
                          </button>
                        )}

                        {!eq.isCancelled && (
                          <button
                            onClick={() => openEditEquipmentModal(eq)}
                            className={`p-1.5 rounded-xl border transition-colors ${
                              isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                            }`}
                            title="Ekipman Bilgilerini Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}

                        {eq.isCancelled ? (
                          <button
                            onClick={() => handleRestoreEquipment(eq.id)}
                            className="p-1.5 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                            title="Ekipmanı Geri Yükle"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSoftDeleteEquipment(eq.id)}
                            className="p-1.5 rounded-xl border bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
                            title="Ekipmanı Sil (Soft Delete)"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-TAB 2: KİRALIK ARAÇ SÖZLEŞMELERİ TABLOSU */}
      {subTab === 'RENTALS' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="p-4">Kiralık Araç / Ekipman</th>
                <th className="p-4">Kiralayan Tedarikçi</th>
                <th className="p-4">Kiralama Tipi & Fiyatı</th>
                <th className="p-4">Kiralama Dönemi</th>
                <th className="p-4">Yakıt Koşulu</th>
                <th className="p-4 text-center">Kira Durumu</th>
                <th className="p-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {rentalEquipments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                    Kayıtlı kiralık araç sözleşmesi bulunamadı.
                  </td>
                </tr>
              ) : (
                rentalEquipments.map((eq) => {
                  const todayIso = getTodayIsoString();
                  const isExpired = eq.rentalEndDate && eq.rentalEndDate < todayIso;

                  return (
                    <tr key={eq.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                      <td className={`p-4 font-bold ${textTitle}`}>
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-[#f06e5b]" />
                          <span>{eq.name}</span>
                        </div>
                        <div className="text-[10px] font-mono text-rose-500 font-semibold">{eq.plateOrSerial} • {eq.projectName}</div>
                      </td>
                      <td className="p-4 font-bold text-sky-600 dark:text-sky-400">
                        🏢 {eq.supplierName || 'Borusan Cat Kiralama'}
                      </td>
                      <td className="p-4 font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                        ₺{(eq.rentalRate || 0).toLocaleString('tr-TR')} / {eq.rentalType === 'HOURLY' ? 'Saat' : eq.rentalType === 'DAILY' ? 'Gün' : 'Ay'}
                      </td>
                      <td className="p-4 font-mono text-xs font-bold whitespace-nowrap">
                        {isExpired ? (
                          <span className="text-rose-500 font-extrabold flex items-center gap-1">
                            📅 {eq.rentalStartDate || '01.08.2026'} ➔ {eq.rentalEndDate}
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-500 font-sans">BİTTİ</span>
                          </span>
                        ) : (
                          <span className="text-amber-600 dark:text-amber-400 font-bold">
                            📅 {eq.rentalStartDate || '01.08.2026'} ➔ {eq.rentalEndDate || '30.09.2026'}
                          </span>
                        )}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {eq.fuelPolicy === 'INCLUDED' ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                            ⛽ Yakıt Kiralayana Ait
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                            ⛽ Yakıt Şantiyeden (Hariç)
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center whitespace-nowrap">
                        {eq.isCancelled ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-500/10 text-slate-400 border border-slate-500/20">
                            🗑️ İptal Edildi
                          </span>
                        ) : isExpired ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                            🚨 Süresi Doldu
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            ✅ Sözleşme Aktif
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditEquipmentModal(eq)}
                            className="p-1.5 rounded-xl border bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20"
                            title="Sözleşmeyi / Tarihi Uzat & Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {eq.isCancelled ? (
                            <button
                              onClick={() => handleRestoreEquipment(eq.id)}
                              className="p-1.5 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                              title="Geri Yükle"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleSoftDeleteEquipment(eq.id)}
                              className="p-1.5 rounded-xl border bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
                              title="Sil"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-TAB 3: PERİYODİK BAKIM & KİRA BİTİŞ TAKVİMİ (TEXT COLORS FULLY FIXED FOR LIGHT & DARK MODES) */}
      {subTab === 'MAINTENANCE' && (
        <div className="p-6 space-y-4 text-xs">
          <h4 className="font-extrabold text-sm uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <Wrench className="w-4 h-4" />
            <span>Yaklaşan Bakım ve Kiralama Bitiş Tarihleri</span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEquipments.map((eq) => (
              <div key={eq.id} className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-2.5`}>
                <div className="flex items-center justify-between border-b pb-2 border-slate-200 dark:border-slate-800">
                  <div className={`font-extrabold text-sm ${textTitle}`}>{eq.name}</div>
                  <span className="font-mono text-xs text-rose-500 font-bold">{eq.plateOrSerial}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`font-medium ${textSub}`}>Mülkiyet Tipi:</span>
                  <span className={`font-bold ${textTitle}`}>{eq.ownership === 'RENTAL' ? `Kiralık (${eq.supplierName})` : 'Özsermaye'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`font-medium ${textSub}`}>Mevcut Sayaç Saati:</span>
                  <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-xs">⏱️ {eq.currentHours} Saat</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`font-medium ${textSub}`}>Gelecek Bakım Tarihi:</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-400">📅 {eq.nextMaintenanceDate}</span>
                </div>
                {eq.ownership === 'RENTAL' && (
                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-slate-800">
                    <span className={`font-medium ${textSub}`}>Kira Bitiş Tarihi:</span>
                    {eq.rentalEndDate && eq.rentalEndDate < getTodayIsoString() ? (
                      <span className="font-mono font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20 text-[11px]">
                        🚨 Süresi Doldu ({eq.rentalEndDate})
                      </span>
                    ) : (
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ⏳ {eq.rentalEndDate || '30.09.2026'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* POPUP MODAL 1: EKİPMAN DETAY MODALI */}
      {selectedEquipmentDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-emerald-600 flex items-center justify-center text-white font-black shadow-md">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>{selectedEquipmentDetail.name}</h3>
                  <p className={`text-xs ${textSub}`}>{selectedEquipmentDetail.plateOrSerial} • {selectedEquipmentDetail.projectName}</p>
                </div>
              </div>

              <button onClick={() => setSelectedEquipmentDetail(null)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'} space-y-2`}>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Mülkiyet Tipi:</span>
                  <span className="font-extrabold text-sky-600 dark:text-sky-400">
                    {selectedEquipmentDetail.ownership === 'RENTAL' ? '🏷️ KIRALIK EKİPMAN' : '🏢 ÖZSERMAYE'}
                  </span>
                </div>
                {selectedEquipmentDetail.ownership === 'RENTAL' && (
                  <>
                    <div className="flex justify-between items-center">
                      <span className={`font-medium ${textSub}`}>Kiralayan Tedarikçi:</span>
                      <span className={`font-bold ${textTitle}`}>{selectedEquipmentDetail.supplierName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`font-medium ${textSub}`}>Kira Fiyatı:</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">₺{(selectedEquipmentDetail.rentalRate || 0).toLocaleString('tr-TR')} ({selectedEquipmentDetail.rentalType === 'MONTHLY' ? 'Aylık' : selectedEquipmentDetail.rentalType === 'DAILY' ? 'Günlük' : 'Saatlik'})</span>
                    </div>
                    {selectedEquipmentDetail.rentalStartDate && selectedEquipmentDetail.rentalEndDate && (
                      <div className="flex justify-between items-center pt-1.5 pb-1 border-t border-b border-dashed border-sky-500/20 my-1">
                        <span className={`font-medium ${textSub}`}>Kira Başlangıç / Bitiş:</span>
                        <span className="font-mono font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{selectedEquipmentDetail.rentalStartDate} ➔ {selectedEquipmentDetail.rentalEndDate}</span>
                        </span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Mevcut Çalışma Saati:</span>
                  <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">⏱️ {selectedEquipmentDetail.currentHours} Saat</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Günlük Tüketim:</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-400">⛽ {selectedEquipmentDetail.dailyFuelLiters} Litre/gün</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Zimmetli Operatör:</span>
                  <span className={`font-bold ${textTitle}`}>👤 {selectedEquipmentDetail.assignedOperator}</span>
                </div>
              </div>

              {/* BELGE GÖRÜNTÜLEME ALANI */}
              <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-amber-500/30 bg-amber-500/5' : 'border-amber-300 bg-amber-50/50'} space-y-2.5`}>
                <div className="font-extrabold text-amber-600 dark:text-amber-400 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4" />
                    <span>Ruhsat & Kiralama Sözleşmesi Belgesi</span>
                  </span>
                  {(selectedEquipmentDetail.documentName || selectedEquipmentDetail.documentUrl) && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 font-bold flex items-center gap-1">
                      <FileCheck className="w-3 h-3" /> Resmî Evrak
                    </span>
                  )}
                </div>

                {selectedEquipmentDetail.documentName || selectedEquipmentDetail.documentUrl ? (
                  <div className={`flex items-center justify-between p-3 rounded-xl border text-xs ${isDarkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0 font-black text-sm">
                        📄
                      </div>
                      <div className="truncate">
                        <div className={`font-bold truncate ${textTitle}`}>{selectedEquipmentDetail.documentName || 'Kiralama_Sozlesmesi_Ve_Ruhsat.pdf'}</div>
                        <div className="text-[10px] text-slate-400 font-medium">Onaylı Şantiye Kiralama Evrakı</div>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedDocPreview({
                        name: selectedEquipmentDetail.documentName || 'Kiralama_Sozlesmesi_Ve_Ruhsat.pdf',
                        url: selectedEquipmentDetail.documentUrl || '',
                        equipmentName: selectedEquipmentDetail.name,
                      })}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:opacity-95 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shrink-0 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Belgeyi İncele</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl border border-dashed border-slate-700 text-center text-slate-400 text-xs font-medium">
                    Sisteme henüz yüklenmiş bir ruhsat veya sözleşme belgesi bulunmuyor.
                  </div>
                )}
              </div>
            </div>

            <div className={`p-4 border-t flex justify-end ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button onClick={() => setSelectedEquipmentDetail(null)} className={`px-5 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: BELGE GÖRÜNTÜLEME VIEWER (DOCUMENT PREVIEW) */}
      {selectedDocPreview && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-2xl overflow-hidden shadow-2xl ${cardBg} flex flex-col max-h-[85vh]`}>
            <div className={`p-5 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center font-black">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-sm ${textTitle}`}>{selectedDocPreview.name}</h3>
                  <p className={`text-[11px] ${textSub}`}>{selectedDocPreview.equipmentName} • Resmi Ruhsat & Kiralama Belgesi</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedDocPreview.url && (
                  <a
                    href={selectedDocPreview.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-400 flex items-center gap-1 text-xs font-bold"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Aç</span>
                  </a>
                )}
                <button onClick={() => setSelectedDocPreview(null)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* PREVIEW CONTENT CANVAS */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-4 text-xs font-sans`}>
                <div className="flex items-center justify-between border-b pb-3 border-dashed border-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📄</span>
                    <div>
                      <div className="font-extrabold text-amber-500 text-sm">EKİPMAN MÜLKİYET & KİRALAMA SÖZLEŞMESİ</div>
                      <div className="text-[10px] text-slate-400">Belge Kimliği: DOC-EQ-2026-9028</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                    ✓ Resmî Onaylı Belge
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-[11px] p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                  <div>
                    <span className="text-slate-400 block font-medium">Ekipman / Araç:</span>
                    <span className="font-bold text-white">{selectedDocPreview.equipmentName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Dosya Adı:</span>
                    <span className="font-mono text-sky-400 truncate block">{selectedDocPreview.name}</span>
                  </div>
                </div>

                {/* SAMPLE DOCUMENT VISUAL CANVAS */}
                <div className={`p-8 rounded-2xl border text-center space-y-3 ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
                  <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center text-3xl font-black shadow-inner">
                    📑
                  </div>
                  <div className="font-extrabold text-sm">{selectedDocPreview.name}</div>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Bu evrak, şantiye yönetimi ve tedarikçi firma arasında imzalanan resmi kiralama ve mülkiyet ruhsat sözleşmesini temsil etmektedir.
                  </p>

                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={() =>
                        setAlertModalConfig({
                          isOpen: true,
                          title: 'Belge İndiriliyor',
                          message: `"${selectedDocPreview.name}" belgesi cihazınıza indiriliyor...`,
                          variant: 'info',
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md"
                    >
                      <Download className="w-4 h-4" />
                      <span>Belgeyi Cihaza İndir (PDF)</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className={`p-4 border-t flex justify-end ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button onClick={() => setSelectedDocPreview(null)} className={`px-5 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: YENİ EKİPMAN / DÜZENLE */}
      {showAddEquipmentModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>
                {editingEquipment ? '✏️ Ekipman Bilgilerini Düzenle' : '🚜 Yeni Ekipman / Kiralık Araç Tanımla'}
              </h3>
              <button onClick={() => setShowAddEquipmentModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEquipmentSubmit} className="p-6 space-y-4 text-xs font-semibold max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Ekipman / Araç Adı</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: CAT 320 Ekskavatör Kepçe"
                    value={newEqData.name}
                    onChange={(e) => setNewEqData({ ...newEqData, name: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Plaka veya Seri No</label>
                  <input
                    type="text"
                    required
                    placeholder="34 FA 9028"
                    value={newEqData.plateOrSerial}
                    onChange={(e) => setNewEqData({ ...newEqData, plateOrSerial: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Mülkiyet Tipi</label>
                  <select
                    value={newEqData.ownership}
                    onChange={(e) => setNewEqData({ ...newEqData, ownership: e.target.value as any })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="RENTAL">🏷️ KIRALIK ARAÇ / EKİPMAN</option>
                    <option value="COMPANY_OWNED">🏢 ÖZSERMAYE (ŞİRKET MALI)</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Ekipman Kategorisi</label>
                  <select
                    value={newEqData.category}
                    onChange={(e) => setNewEqData({ ...newEqData, category: e.target.value as any })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  >
                    {vehicleCategories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* RENTAL DETAILS */}
              {newEqData.ownership === 'RENTAL' && (
                <div className={`p-3 rounded-2xl border ${isDarkMode ? 'border-sky-500/30 bg-sky-500/5' : 'border-sky-300 bg-sky-50'} space-y-3`}>
                  <div className="font-extrabold text-sky-600 dark:text-sky-400 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Kiralama & Tedarikçi Detayları</span>
                    </span>
                    {newEqData.rentalStartDate && newEqData.rentalEndDate && (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 border border-sky-500/30">
                        📅 {newEqData.rentalStartDate} ➔ {newEqData.rentalEndDate}
                      </span>
                    )}
                  </div>

                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Kiralayan Firma / Tedarikçi Unvanı</label>
                    <input
                      type="text"
                      placeholder="Borusan Cat Kiralama A.Ş."
                      value={newEqData.supplierName || ''}
                      onChange={(e) => setNewEqData({ ...newEqData, supplierName: e.target.value })}
                      className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={`block mb-1 font-bold ${textSub}`}>Kiralama Tipi</label>
                      <select
                        value={newEqData.rentalType}
                        onChange={(e) => setNewEqData({ ...newEqData, rentalType: e.target.value as any })}
                        className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                      >
                        <option value="HOURLY">Saatlik Kira</option>
                        <option value="DAILY">Günlük Kira</option>
                        <option value="MONTHLY">Aylık Kira</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block mb-1 font-bold ${textSub}`}>Kira Bedeli (TL)</label>
                      <input
                        type="number"
                        value={newEqData.rentalRate || 0}
                        onChange={(e) => setNewEqData({ ...newEqData, rentalRate: parseFloat(e.target.value) || 0 })}
                        className={`w-full rounded-xl px-3 py-2 border font-mono font-bold ${inputBg}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className={`block mb-1 font-bold ${textSub}`}>Kira Başlangıç Tarihi *</label>
                      <input
                        type="date"
                        required={newEqData.ownership === 'RENTAL'}
                        value={newEqData.rentalStartDate || ''}
                        onChange={(e) => {
                          const start = e.target.value;
                          const end = newEqData.rentalEndDate;
                          setNewEqData({
                            ...newEqData,
                            rentalStartDate: start,
                            rentalEndDate: end && end < start ? start : end,
                          });
                        }}
                        className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className={`block mb-1 font-bold ${textSub}`}>Kira Bitiş Tarihi *</label>
                      <input
                        type="date"
                        required={newEqData.ownership === 'RENTAL'}
                        min={newEqData.rentalStartDate || getTodayIsoString()}
                        value={newEqData.rentalEndDate || ''}
                        onChange={(e) => setNewEqData({ ...newEqData, rentalEndDate: e.target.value })}
                        className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Mevcut Sayaç Saati</label>
                  <input
                    type="number"
                    value={newEqData.currentHours}
                    onChange={(e) => setNewEqData({ ...newEqData, currentHours: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Zimmetli Operatör / Sorumlu</label>
                  <PartySelectDropdown
                    value={newEqData.assignedOperator || ''}
                    onChange={(val) => setNewEqData({ ...newEqData, assignedOperator: val })}
                    placeholder="Operatör veya Sorumlu Personel Seçin / Ara..."
                    inputBg={inputBg}
                    textTitle={textTitle}
                    textSub={textSub}
                    isDarkMode={isDarkMode}
                  />
                </div>
              </div>

              {/* BELGE YÜKLEME ALANI */}
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? 'border-amber-500/30 bg-amber-500/5' : 'border-amber-300 bg-amber-50/50'} space-y-2`}>
                <div className="font-extrabold text-amber-600 dark:text-amber-400 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4" />
                    <span>Ruhsat / Kiralama Sözleşmesi Belgesi</span>
                  </span>
                  {newEqData.documentName && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 font-bold flex items-center gap-1">
                      <FileCheck className="w-3 h-3" /> Belge Seçildi
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <label className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed cursor-pointer transition-all text-xs font-bold ${
                    isDarkMode ? 'bg-slate-900/60 border-slate-700 hover:border-amber-500 text-slate-300' : 'bg-white border-slate-300 hover:border-amber-500 text-slate-700'
                  }`}>
                    <UploadCloud className="w-4 h-4 text-amber-500" />
                    <span className="truncate">{newEqData.documentName ? `📄 ${newEqData.documentName}` : 'PDF, Görsel veya Sözleşme Dosyası Yükle / Seç'}</span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={handleDocFileUpload}
                      className="hidden"
                    />
                  </label>
                  {newEqData.documentName && (
                    <button
                      type="button"
                      onClick={() => setNewEqData({ ...newEqData, documentName: '', documentUrl: '' })}
                      className="p-2.5 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 text-xs font-bold shrink-0"
                      title="Belgeyi Kaldır"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddEquipmentModal(false)} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-extrabold shadow-md">
                  {editingEquipment ? 'Güncellemeyi Kaydet' : 'Ekipmanı Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 3: GÜNLÜK SAYAÇ VE YAKIT GİRİŞİ */}
      {showUpdateHoursModal && selectedEquipmentForHours && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>⏱️ Sayaç & Yakıt Girişi</h3>
              <button onClick={() => setShowUpdateHoursModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleHoursSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div className={`p-3 rounded-xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'}`}>
                <div className={`font-extrabold ${textTitle}`}>{selectedEquipmentForHours.name}</div>
                <div className="text-[10px] text-rose-500 font-mono font-bold">{selectedEquipmentForHours.plateOrSerial}</div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Yeni Sayaç Çalışma Saati</label>
                <input
                  type="number"
                  required
                  value={hoursInput}
                  onChange={(e) => setHoursInput(parseFloat(e.target.value) || 0)}
                  className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-emerald-600 dark:text-emerald-400 ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Günlük Yakıt Tüketimi (Litre)</label>
                <input
                  type="number"
                  required
                  value={fuelInput}
                  onChange={(e) => setFuelInput(parseFloat(e.target.value) || 0)}
                  className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-amber-600 dark:text-amber-400 ${inputBg}`}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowUpdateHoursModal(false)} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-extrabold shadow-md">
                  Sayaç Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
