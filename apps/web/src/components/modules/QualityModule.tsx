'use client';

import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Plus,
  Filter,
  X,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Building2,
  Camera,
  Layers,
  ShieldCheck,
  UserCheck,
  Eye,
  Edit,
  Trash2,
  RotateCcw,
  FileCheck,
  Search,
  ChevronDown,
  Check,
} from 'lucide-react';
import { exportToCSV, exportToPDFPrint } from '../../utils/exportUtils';
import { getTodayIsoString } from '../../utils/dateUtils';
import { CustomRole, hasPermission } from '../../types/rbac';
import { AlertModal } from '../modals/AlertModal';
import { PartySelectDropdown } from '../common/PartySelectDropdown';

export interface QualityChecklist {
  id: string;
  projectId: string;
  projectName: string;
  checklistNo: string; // e.g. QA-2026-042
  location: string; // e.g. A Blok 3. Kat Kolon Donatısı
  inspectionType: 'DONATI' | 'KALIP' | 'BETON_DÖKÜM' | 'SU_YALITIMI' | 'TESİSAT';
  inspectorName: string;
  inspectionDate: string;
  status: 'APPROVED' | 'REJECTED_REVISION' | 'PENDING';
  itemsChecked: number;
  itemsPassed: number;
  notes?: string;
  isCancelled?: boolean;
}

export interface PunchListItem {
  id: string;
  projectId: string;
  projectName: string;
  punchNo: string; // e.g. PUNCH-102
  location: string; // e.g. B Blok Daire 14 Banyo Seramiği
  title: string; // e.g. Derz dolgusu eksik ve köşede çatlak karo
  assignedSubcontractor: string;
  severity: 'CRITICAL' | 'MAJOR' | 'MINOR';
  status: 'OPEN' | 'RESOLVED' | 'VERIFIED_CLOSED';
  dueDate: string;
  imageUrl?: string;
  resolutionNote?: string;
  isCancelled?: boolean;
}

interface QualityModuleProps {
  currentUserRole?: string;
  customRoles?: CustomRole[];
  checklists?: QualityChecklist[];
  punchListItems?: PunchListItem[];
  projects?: any[];
  subcontractorContracts?: any[];
  personnel?: any[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  handleAddChecklist?: (item: QualityChecklist) => void;
  handleUpdateChecklistStatus?: (id: string, status: 'APPROVED' | 'REJECTED_REVISION') => void;
  handleDeleteChecklist?: (id: string) => void;
  handleUpdateChecklist?: (updated: QualityChecklist) => void;
  handleAddPunchItem?: (item: PunchListItem) => void;
  handleUpdatePunchStatus?: (id: string, status: 'OPEN' | 'RESOLVED' | 'VERIFIED_CLOSED', note?: string) => void;
  handleDeletePunchItem?: (id: string) => void;
  handleUpdatePunchItem?: (updated: PunchListItem) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeGreen?: string;
}



const INITIAL_QUALITY_CHECKLISTS: QualityChecklist[] = [];
const INITIAL_PUNCH_LIST_ITEMS: PunchListItem[] = [];

export const QualityModule: React.FC<QualityModuleProps> = ({
  checklists: propChecklists = [],
  punchListItems: propPunchItems = [],
  projects = [],
  subcontractorContracts = [],
  personnel = [],
  selectedProjectId = 'ALL',
  activeSelectedProjectName = 'Tüm Projeler',
  handleAddChecklist = () => {},
  handleUpdateChecklistStatus = () => {},
  handleDeleteChecklist = () => {},
  handleUpdateChecklist = () => {},
  handleAddPunchItem = () => {},
  handleUpdatePunchStatus = () => {},
  handleDeletePunchItem = () => {},
  handleUpdatePunchItem = () => {},
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  badgeGreen = 'bg-emerald-500/20 text-emerald-400',
}) => {
  const [localChecklists, setLocalChecklists] = useState<QualityChecklist[]>(() => {
    if (propChecklists && propChecklists.length > 0) return propChecklists;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_quality_checklists');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });

  const [localPunchItems, setLocalPunchItems] = useState<PunchListItem[]>(() => {
    if (propPunchItems && propPunchItems.length > 0) return propPunchItems;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_quality_punch_items');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_quality_checklists', JSON.stringify(localChecklists));
    }
  }, [localChecklists]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_quality_punch_items', JSON.stringify(localPunchItems));
    }
  }, [localPunchItems]);

  const onUpdatePunchStatus = (id: string, status: 'OPEN' | 'RESOLVED' | 'VERIFIED_CLOSED', note?: string) => {
    setLocalPunchItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status, resolutionNote: note || item.resolutionNote } : item))
    );
    if (handleUpdatePunchStatus) {
      handleUpdatePunchStatus(id, status, note);
    }
  };

  const onDeletePunchItem = (id: string) => {
    setLocalPunchItems((prev) => prev.map((item) => (item.id === id ? { ...item, isCancelled: true } : item)));
    if (handleDeletePunchItem) {
      handleDeletePunchItem(id);
    }
  };

  const onUpdateChecklistStatus = (id: string, status: 'APPROVED' | 'REJECTED_REVISION' | 'PENDING') => {
    setLocalChecklists((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    if (handleUpdateChecklistStatus) {
      handleUpdateChecklistStatus(id, status as any);
    }
  };

  const onDeleteChecklist = (id: string) => {
    setLocalChecklists((prev) => prev.map((item) => (item.id === id ? { ...item, isCancelled: true } : item)));
    if (handleDeleteChecklist) {
      handleDeleteChecklist(id);
    }
  };

  const [activeSubTab, setActiveSubTab] = useState<'checklists' | 'punchlist'>('punchlist');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [showAddPunchModal, setShowAddPunchModal] = useState(false);
  const [showAddChecklistModal, setShowAddChecklistModal] = useState(false);

  const [selectedPunchDetail, setSelectedPunchDetail] = useState<PunchListItem | null>(null);
  const [selectedChecklistDetail, setSelectedChecklistDetail] = useState<QualityChecklist | null>(null);

  const [editingPunch, setEditingPunch] = useState<PunchListItem | null>(null);
  const [editingChecklist, setEditingChecklist] = useState<QualityChecklist | null>(null);

  const [newPunch, setNewPunch] = useState<Partial<PunchListItem>>({
    projectId: projects[0]?.id || 'proj-1',
    location: '',
    title: '',
    assignedSubcontractor: 'Kaya Kalıp & İskele A.Ş.',
    severity: 'MAJOR',
    dueDate: typeof window !== 'undefined' ? getTodayIsoString() : '2026-09-06',
  });

  const [newChecklist, setNewChecklist] = useState<Partial<QualityChecklist>>({
    projectId: projects[0]?.id || 'proj-1',
    location: 'A Blok 5. Kat Kolon & Perde Kalıbı',
    inspectionType: 'KALIP',
    inspectorName: 'Mehmet Yılmaz (Kalite Mühendisi)',
    inspectionDate: '2026-09-01',
    itemsChecked: 10,
    itemsPassed: 10,
    status: 'APPROVED',
    notes: 'Kalıp terazisi ve aks kontolleri uygun.',
  });

  const filteredChecklists = localChecklists.filter((c) => {
    if (c.isCancelled) return false;
    const matchProject = selectedProjectId === 'ALL' || c.projectId === selectedProjectId;
    const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery = !q || c.location.toLowerCase().includes(q) || c.checklistNo.toLowerCase().includes(q) || c.inspectorName.toLowerCase().includes(q);
    return matchProject && matchStatus && matchQuery;
  });

  const filteredPunchItems = localPunchItems.filter((p) => {
    const matchProject = selectedProjectId === 'ALL' || p.projectId === selectedProjectId;
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery = !q || p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q) || p.assignedSubcontractor.toLowerCase().includes(q);
    return matchProject && matchStatus && matchQuery;
  });

  const openPunchCount = filteredPunchItems.filter((p) => p.status === 'OPEN').length;
  const resolvedPunchCount = filteredPunchItems.filter((p) => p.status === 'RESOLVED').length;
  const verifiedClosedCount = filteredPunchItems.filter((p) => p.status === 'VERIFIED_CLOSED').length;

  const activeSubcontractors = (subcontractorContracts || []).filter(
    (c) => !newPunch.projectId || newPunch.projectId === 'ALL' || c.projectId === newPunch.projectId
  );

  const activePersonnel = (personnel || []).filter(
    (p) => !p.isCancelled && (!newPunch.projectId || newPunch.projectId === 'ALL' || p.projectId === newPunch.projectId || !p.projectId)
  );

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

  const handlePunchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPunch.title || !newPunch.location) return;

    const todayIso = getTodayIsoString();
    if (newPunch.dueDate && newPunch.dueDate < todayIso) {
      setAlertModalConfig({
        isOpen: true,
        title: 'Geçersiz Termin Tarihi',
        message: `Kusur/eksik giderme termini geçmiş bir tarih (${newPunch.dueDate}) olamaz. Lütfen bugün (${todayIso}) veya ileri bir tarih seçiniz.`,
        variant: 'warning',
      });
      return;
    }

    const targetProj = projects.find((p) => p.id === newPunch.projectId) || projects[0] || { id: 'proj-1', name: 'Maslak Towers Projesi' };

    const created: PunchListItem = {
      id: `punch-${Date.now()}`,
      projectId: targetProj.id,
      projectName: targetProj.name,
      punchNo: `PUNCH-${Math.floor(100 + Math.random() * 900)}`,
      location: newPunch.location,
      title: newPunch.title,
      assignedSubcontractor: newPunch.assignedSubcontractor || 'Genel Taşeron',
      severity: (newPunch.severity as any) || 'MAJOR',
      status: 'OPEN',
      dueDate: newPunch.dueDate || getTodayIsoString(),
      imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    };

    setLocalPunchItems((prev) => [created, ...prev]);
    handleAddPunchItem(created);
    setShowAddPunchModal(false);
  };

  const handleChecklistFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChecklist.location || !newChecklist.inspectorName) return;

    const targetProj = projects.find((p) => p.id === newChecklist.projectId) || projects[0] || { id: 'proj-1', name: 'Maslak Towers Projesi' };

    const created: QualityChecklist = {
      id: `qa-${Date.now()}`,
      projectId: targetProj.id,
      projectName: targetProj.name,
      checklistNo: `QA-2026-${Math.floor(100 + Math.random() * 900)}`,
      location: newChecklist.location,
      inspectionType: (newChecklist.inspectionType as any) || 'KALIP',
      inspectorName: newChecklist.inspectorName,
      inspectionDate: newChecklist.inspectionDate || '2026-09-01',
      itemsChecked: Number(newChecklist.itemsChecked) || 10,
      itemsPassed: Number(newChecklist.itemsPassed) || 10,
      status: (newChecklist.status as any) || 'APPROVED',
      notes: newChecklist.notes || '',
    };

    setLocalChecklists((prev) => [created, ...prev]);
    handleAddChecklist(created);
    setShowAddChecklistModal(false);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Şantiye', 'Kusur No', 'Lokasyon', 'Kusur / Eksik Açıklaması', 'Sorumlu Taşeron', 'Önem Derecesi', 'Durum', 'Termin Tarihi'];
    const rows = filteredPunchItems.map((p) => [
      p.projectName,
      p.punchNo,
      p.location,
      p.title,
      p.assignedSubcontractor,
      p.severity,
      p.status,
      p.dueDate,
    ]);
    exportToCSV('Kalite_PunchList_Eksik_Listesi', headers, rows);
  };

  // Export PDF
  const handleExportPDF = () => {
    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Şantiye</th>
            <th>Kusur No</th>
            <th>Lokasyon</th>
            <th>Kusur Açıklaması</th>
            <th>Sorumlu Taşeron</th>
            <th>Önem Derecesi</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>
          ${filteredPunchItems
            .map(
              (p) => `
            <tr>
              <td>${p.projectName}</td>
              <td><b>${p.punchNo}</b></td>
              <td>${p.location}</td>
              <td>${p.title}</td>
              <td>${p.assignedSubcontractor}</td>
              <td><b style="color: ${p.severity === 'CRITICAL' ? '#dc2626' : '#d97706'};">${p.severity}</b></td>
              <td>${p.status}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;
    exportToPDFPrint('Şantiye Kalite Kontrol & Punch List Raporu', htmlTable);
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <ClipboardCheck className="w-5 h-5 text-indigo-500" />
            <span>Kalite Kontrol (QA/QC), Punch List & Kusur Takibi</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Şantiye imalat teslim kontrol formlarını onaylayın, fotoğraflı eksik/kusur listesini (Punch List) taşeronlara atayın.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {activeSubTab === 'punchlist' ? (
            hasPermission(currentUserRole || '', 'quality:create_punch', customRoles) && (
              <button
                onClick={() => {
                  setEditingPunch(null);
                  setNewPunch({
                    projectId: projects[0]?.id || 'proj-1',
                    location: '',
                    title: '',
                    assignedSubcontractor: 'Kaya Kalıp & İskele A.Ş.',
                    severity: 'MAJOR',
                    dueDate: getTodayIsoString(),
                  });
                  setShowAddPunchModal(true);
                }}
                className="px-3.5 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>+ Kusur / Eksik Ekle</span>
              </button>
            )
          ) : (
            hasPermission(currentUserRole || '', 'quality:create_checklist', customRoles) && (
              <button
                onClick={() => setShowAddChecklistModal(true)}
                className="px-3.5 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>+ Yeni İmalat Onay Formu Ekle (QA/QC)</span>
              </button>
            )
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

      {/* METRICS SUMMARY */}
      <div className={`p-6 border-b grid grid-cols-1 sm:grid-cols-3 gap-4 ${isDarkMode ? 'border-slate-800 bg-slate-900/30' : 'border-slate-200/80 bg-slate-50/50'}`}>
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'} space-y-1`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">Açık Kusur / Eksik Sayısı</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-rose-600 dark:text-rose-400">{openPunchCount} Açık</span>
            <span className="text-[10px] text-rose-500 font-bold bg-rose-500/10 px-2 py-0.5 rounded-full">Çözüm Bekliyor</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'} space-y-1`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">Taşeron Tarafından Giderilen</span>
            <CheckCircle2 className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-amber-600 dark:text-amber-400">{resolvedPunchCount} Bildirildi</span>
            <span className="text-[10px] text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full">Onay Bekliyor</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'} space-y-1`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">Onaylanıp Kapatılan</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{verifiedClosedCount} Kapalı</span>
            <span className="text-[10px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">Kalite Onaylı</span>
          </div>
        </div>
      </div>

      {/* HORIZONTAL STANDARD TAB BAR (MATCHING DOCUMENTS MODULE STANDARD) */}
      <div className={`px-6 pt-4 border-b flex items-center gap-6 overflow-x-auto ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <button
          onClick={() => setActiveSubTab('punchlist')}
          className={`pb-3 font-extrabold text-xs flex items-center gap-2 border-b-2 transition-all shrink-0 ${
            activeSubTab === 'punchlist'
              ? 'border-indigo-500 text-indigo-500'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>🚩 Punch List (Kusur & Eksik Takibi)</span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 text-[10px] font-mono">
            {localPunchItems.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('checklists')}
          className={`pb-3 font-extrabold text-xs flex items-center gap-2 border-b-2 transition-all shrink-0 ${
            activeSubTab === 'checklists'
              ? 'border-indigo-500 text-indigo-500'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>📋 İmalat Onay Formları (QA/QC)</span>
          <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-500 text-[10px] font-mono">
            {localChecklists.length}
          </span>
        </button>
      </div>

      {/* FILTER TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-80">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Lokasyon, başlık veya mühendis ara..."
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

        {activeSubTab === 'punchlist' && (
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
            >
              <option value="ALL">🌐 Tüm Durumlar</option>
              <option value="OPEN">🔴 Açık Kusurlar</option>
              <option value="RESOLVED">🟡 Taşeron Giderdi (Kontrol Bekliyor)</option>
              <option value="VERIFIED_CLOSED">🟢 Onaylandı & Kapatıldı</option>
            </select>
          </div>
        )}
      </div>

      {/* SUB TAB 1: PUNCH LIST TABLE */}
      {activeSubTab === 'punchlist' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider text-slate-400 ${isDarkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50'}`}>
                <th className="p-4">Kusur No & Şantiye</th>
                <th className="p-4">Lokasyon & Başlık</th>
                <th className="p-4">Sorumlu Taşeron</th>
                <th className="p-4">Önem Derecesi</th>
                <th className="p-4">Termin Tarihi</th>
                <th className="p-4">Durum</th>
                <th className="p-4 text-right">İşlem / Detay</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${isDarkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
              {filteredPunchItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun şantiye kusur/eksik kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredPunchItems.map((p) => (
                  <tr key={p.id} className={`hover:bg-slate-500/5 transition-colors ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <td className="p-4 font-bold">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 font-mono text-[10px]">
                        {p.punchNo}
                      </span>
                      <div className={`text-[11px] mt-0.5 ${textSub}`}>{p.projectName}</div>
                    </td>

                    <td className="p-4 font-extrabold">
                      <div className={textTitle}>{p.title}</div>
                      <div className="text-[10px] text-indigo-500 font-bold flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        <span>{p.location}</span>
                      </div>
                    </td>

                    <td className={`p-4 font-bold ${textTitle}`}>
                      👤 {p.assignedSubcontractor}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      {p.severity === 'CRITICAL' ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 font-black text-[10px] uppercase whitespace-nowrap inline-flex items-center gap-1">
                          🚨 KRİTİK KUSUR
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold text-[10px] uppercase whitespace-nowrap inline-flex items-center gap-1">
                          ⚠️ STANDART KUSUR
                        </span>
                      )}
                    </td>

                    <td className="p-4 font-mono text-slate-400 whitespace-nowrap">
                      📅 {p.dueDate}
                    </td>

                    <td className="p-4 font-bold whitespace-nowrap">
                      {p.status === 'VERIFIED_CLOSED' ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-black text-[10px] whitespace-nowrap inline-flex items-center gap-1">
                          ✅ ONAYLANDI & KAPATILDI
                        </span>
                      ) : p.status === 'RESOLVED' ? (
                        <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold text-[10px] whitespace-nowrap inline-flex items-center gap-1">
                          🟡 GİDERİLDİ (KONTROL BEKLİYOR)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 font-bold text-[10px] whitespace-nowrap inline-flex items-center gap-1">
                          🔴 AÇIK KUSUR
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      <button
                        onClick={() => setSelectedPunchDetail(p)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-500 hover:bg-indigo-500 hover:text-white font-extrabold transition-all flex items-center gap-1 ml-auto text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detay & İşlemler</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB TAB 2: QA/QC CHECKLISTS TABLE */}
      {activeSubTab === 'checklists' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider text-slate-400 ${isDarkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50'}`}>
                <th className="p-4">Form No & Şantiye</th>
                <th className="p-4">İmalat Lokasyonu</th>
                <th className="p-4">Kontrol Tipi</th>
                <th className="p-4">Denetleyen Mühendis</th>
                <th className="p-4">Tarih</th>
                <th className="p-4">Madde Skor (Geçen/Toplam)</th>
                <th className="p-4 text-right">Onay Durumu / Detay</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${isDarkMode ? 'divide-slate-800/40' : 'divide-slate-200'}`}>
              {filteredChecklists.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun kalite onay formu bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredChecklists.map((c) => (
                  <tr key={c.id} className={`hover:bg-slate-500/5 transition-colors ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <td className="p-4 font-bold">
                      <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-500 border border-sky-500/20 font-mono text-[10px]">
                        {c.checklistNo}
                      </span>
                      <div className={`text-[11px] mt-0.5 ${textSub}`}>{c.projectName}</div>
                    </td>

                    <td className="p-4 font-extrabold">
                      <div className={textTitle}>{c.location}</div>
                    </td>

                    <td className="p-4 font-bold text-amber-500">
                      {c.inspectionType}
                    </td>

                    <td className={`p-4 font-bold ${textTitle}`}>
                      👤 {c.inspectorName}
                    </td>

                    <td className={`p-4 font-mono ${textSub} whitespace-nowrap`}>
                      📅 {c.inspectionDate}
                    </td>

                    <td className="p-4 font-mono font-bold text-emerald-500 whitespace-nowrap">
                      {c.itemsPassed} / {c.itemsChecked} Madde Uygun
                    </td>

                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2.5">
                        {c.status === 'APPROVED' ? (
                          <span className="px-2.5 py-1 rounded-xl text-[11px] font-extrabold bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 flex items-center gap-1">
                            ✅ Onaylandı (Döküm İzni)
                          </span>
                        ) : c.status === 'REJECTED_REVISION' ? (
                          <span className="px-2.5 py-1 rounded-xl text-[11px] font-extrabold bg-rose-500/10 text-rose-500 border border-rose-500/30 flex items-center gap-1">
                            ⚠️ Revizyon Bekleniyor
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-xl text-[11px] font-extrabold bg-amber-500/10 text-amber-500 border border-amber-500/30 flex items-center gap-1">
                            ⏳ Onay Bekliyor
                          </span>
                        )}

                        <button
                          onClick={() => setSelectedChecklistDetail(c)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-500 hover:bg-indigo-500 hover:text-white font-extrabold transition-all flex items-center gap-1 text-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detay & İşlemler</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* POPUP MODAL 1: PUNCH ITEM DETAIL & POPUP ACTIONS */}
      {selectedPunchDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-black shadow-md">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>{selectedPunchDetail.title}</h3>
                  <p className={`text-xs ${textSub}`}>{selectedPunchDetail.punchNo} • {selectedPunchDetail.projectName}</p>
                </div>
              </div>

              <button onClick={() => setSelectedPunchDetail(null)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-semibold">
              <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'} space-y-2`}>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Lokasyon:</span>
                  <span className={`font-bold ${textTitle}`}>📍 {selectedPunchDetail.location}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Sorumlu Taşeron:</span>
                  <span className={`font-bold ${textTitle}`}>👤 {selectedPunchDetail.assignedSubcontractor}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Termin Tarihi:</span>
                  <span className={`font-mono text-slate-400`}>📅 {selectedPunchDetail.dueDate}</span>
                </div>
                {selectedPunchDetail.resolutionNote && (
                  <div className="pt-2 border-t border-slate-700/40 text-amber-500 italic">
                    Çözüm Notu: "{selectedPunchDetail.resolutionNote}"
                  </div>
                )}
              </div>

              {/* ACTION: CHANGE PUNCH STATUS */}
              {(() => {
                const canResolvePunch = hasPermission(currentUserRole, 'quality:resolve_punch', customRoles) || hasPermission(currentUserRole, 'quality:create_punch', customRoles);
                const canVerifyPunch = hasPermission(currentUserRole, 'quality:verify_punch', customRoles);
                const canDeletePunch = hasPermission(currentUserRole, 'quality:delete_punch', customRoles) || currentUserRole === 'IT_ADMIN' || currentUserRole === 'SITE_MANAGER';

                return (
                  <>
                    <div className="space-y-2">
                      <label className={`block font-bold ${textSub}`}>Kusur Çözüm Durumunu Güncelle</label>
                      <div className="grid grid-cols-2 gap-2">
                        {canResolvePunch ? (
                          <button
                            onClick={() => {
                              onUpdatePunchStatus(selectedPunchDetail.id, 'RESOLVED', 'Taşeron / Saha ekibi kusuru giderdiğini bildirdi.');
                              setSelectedPunchDetail(null);
                            }}
                            className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-extrabold hover:bg-amber-500/20 text-xs transition-all flex items-center justify-center gap-1"
                          >
                            🟡 Giderildi Bildir
                          </button>
                        ) : (
                          <button
                            disabled
                            className="p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40 text-slate-500 font-bold text-xs cursor-not-allowed opacity-60 flex items-center justify-center gap-1"
                            title="Bu yetkiye sahip değilsiniz ('quality:resolve_punch')."
                          >
                            🔒 Giderildi (Yetkisiz)
                          </button>
                        )}

                        {canVerifyPunch ? (
                          <button
                            onClick={() => {
                              onUpdatePunchStatus(selectedPunchDetail.id, 'VERIFIED_CLOSED', 'Mühendis / İSG Kontrol edip onayladı.');
                              setSelectedPunchDetail(null);
                            }}
                            className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-extrabold hover:bg-emerald-500/20 text-xs transition-all flex items-center justify-center gap-1"
                          >
                            ✅ Kontrol Et & Kapat
                          </button>
                        ) : (
                          <button
                            disabled
                            className="p-2.5 rounded-xl bg-slate-800/30 border border-slate-700/40 text-slate-500 font-bold text-xs cursor-not-allowed opacity-60 flex items-center justify-center gap-1"
                            title="Bu yetkiye sahip değilsiniz ('quality:verify_punch')."
                          >
                            🔒 Kontrol Et & Kapat (Yetkisiz)
                          </button>
                        )}
                      </div>
                    </div>

                    {/* UNIVERSAL POPUP ACTIONS: DÜZENLE & SİL */}
                    <div className="pt-3 border-t border-slate-700/40 flex items-center justify-between">
                      {canDeletePunch ? (
                        <button
                          onClick={() => {
                            onDeletePunchItem(selectedPunchDetail.id);
                            setSelectedPunchDetail(null);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white font-extrabold transition-all flex items-center gap-1.5 text-xs"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Kusur Kaydını Sil</span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="px-3.5 py-2 rounded-xl bg-slate-800/30 border border-slate-700/40 text-slate-500 font-bold text-xs cursor-not-allowed opacity-60 flex items-center gap-1.5"
                          title="Bu kaydı silme yetkiniz bulunmamaktadır ('quality:delete_punch')."
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Sil (Yetkisiz)</span>
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedPunchDetail(null)}
                        className={`px-5 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}
                      >
                        Kapat
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: QA/QC CHECKLIST DETAIL & POPUP ACTIONS */}
      {selectedChecklistDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white font-black shadow-md">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>{selectedChecklistDetail.checklistNo}</h3>
                  <p className={`text-xs ${textSub}`}>{selectedChecklistDetail.projectName} • {selectedChecklistDetail.location}</p>
                </div>
              </div>

              <button onClick={() => setSelectedChecklistDetail(null)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-semibold">
              {(() => {
                const canApproveChecklist = hasPermission(currentUserRole, 'quality:approve_checklist', customRoles) || ['IT_ADMIN', 'SITE_MANAGER', 'FIELD_ENGINEER'].includes(currentUserRole);
                const canDeleteChecklist = hasPermission(currentUserRole, 'quality:delete_punch', customRoles) || ['IT_ADMIN', 'SITE_MANAGER'].includes(currentUserRole);

                return (
                  <>
                    <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'} space-y-2`}>
                      <div className="flex justify-between items-center">
                        <span className={`font-medium ${textSub}`}>Kontrol Tipi:</span>
                        <span className="font-bold text-amber-500">{selectedChecklistDetail.inspectionType}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`font-medium ${textSub}`}>Mevcut Onay Durumu:</span>
                        {selectedChecklistDetail.status === 'APPROVED' ? (
                          <span className="font-extrabold text-emerald-500 flex items-center gap-1">✅ Onaylandı (Döküm İzni)</span>
                        ) : selectedChecklistDetail.status === 'REJECTED_REVISION' ? (
                          <span className="font-extrabold text-rose-500 flex items-center gap-1">⚠️ Revizyon Bekleniyor</span>
                        ) : (
                          <span className="font-extrabold text-amber-500 flex items-center gap-1">⏳ Onay Bekliyor</span>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`font-medium ${textSub}`}>Denetleyen Mühendis:</span>
                        <span className={`font-bold ${textTitle}`}>👤 {selectedChecklistDetail.inspectorName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`font-medium ${textSub}`}>Denetim Tarihi:</span>
                        <span className="font-mono text-slate-400">📅 {selectedChecklistDetail.inspectionDate}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`font-medium ${textSub}`}>Uygun Madde / Toplam:</span>
                        <span className="font-mono font-bold text-emerald-500">{selectedChecklistDetail.itemsPassed} / {selectedChecklistDetail.itemsChecked} Madde</span>
                      </div>
                      {selectedChecklistDetail.notes && (
                        <div className={`pt-2 border-t text-xs italic ${isDarkMode ? 'border-slate-700/40 text-slate-300' : 'border-slate-200 text-slate-700'}`}>
                          Notlar: "{selectedChecklistDetail.notes}"
                        </div>
                      )}
                    </div>

                    {/* ACTION: CHANGE CHECKLIST STATUS */}
                    <div className="space-y-2">
                      <label className={`block font-bold ${textSub}`}>İmalat Onay Durumunu Güncelle</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          disabled={!canApproveChecklist}
                          onClick={() => {
                            onUpdateChecklistStatus(selectedChecklistDetail.id, 'APPROVED');
                            setSelectedChecklistDetail(null);
                          }}
                          title={!canApproveChecklist ? '🔒 Döküm İzni Onaylama yetkiniz bulunmamaktadır.' : ''}
                          className={`p-2.5 rounded-xl border font-extrabold text-xs transition-all flex items-center justify-center gap-1 ${
                            !canApproveChecklist
                              ? 'opacity-50 cursor-not-allowed bg-slate-800/40 border-slate-700 text-slate-500'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 active:scale-95'
                          }`}
                        >
                          <span>✅ Onayla (Döküm İzni)</span>
                        </button>

                        <button
                          disabled={!canApproveChecklist}
                          onClick={() => {
                            onUpdateChecklistStatus(selectedChecklistDetail.id, 'REJECTED_REVISION');
                            setSelectedChecklistDetail(null);
                          }}
                          title={!canApproveChecklist ? '🔒 Revizyon İsteme yetkiniz bulunmamaktadır.' : ''}
                          className={`p-2.5 rounded-xl border font-extrabold text-xs transition-all flex items-center justify-center gap-1 ${
                            !canApproveChecklist
                              ? 'opacity-50 cursor-not-allowed bg-slate-800/40 border-slate-700 text-slate-500'
                              : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 active:scale-95'
                          }`}
                        >
                          <span>⚠️ Revizyon İste</span>
                        </button>
                      </div>
                    </div>

                    {/* UNIVERSAL POPUP ACTIONS: DÜZENLE & SİL */}
                    <div className="pt-3 border-t border-slate-700/40 flex items-center justify-between">
                      <button
                        disabled={!canDeleteChecklist}
                        onClick={() => {
                          onDeleteChecklist(selectedChecklistDetail.id);
                          setSelectedChecklistDetail(null);
                        }}
                        title={!canDeleteChecklist ? '🔒 Form Silme yetkiniz bulunmamaktadır.' : ''}
                        className={`px-3.5 py-2 rounded-xl border font-extrabold transition-all flex items-center gap-1.5 text-xs ${
                          !canDeleteChecklist
                            ? 'opacity-50 cursor-not-allowed bg-slate-800/40 border-slate-700 text-slate-500'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Onay Formunu Sil</span>
                      </button>

                      <button
                        onClick={() => setSelectedChecklistDetail(null)}
                        className={`px-5 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}
                      >
                        Kapat
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 3: YENİ KUSUR EKLENMESİ */}
      {showAddPunchModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>🚩 Yeni Şantiye Kusuru / Eksik Ekle</h3>
              <button onClick={() => setShowAddPunchModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePunchFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Şantiye Seçin</label>
                <select
                  value={newPunch.projectId}
                  onChange={(e) => setNewPunch({ ...newPunch, projectId: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Kusurlu İmalat Lokasyonu</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: A Blok 3. Kat Daire 14 Banyo"
                  value={newPunch.location}
                  onChange={(e) => setNewPunch({ ...newPunch, location: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Kusur / Eksik Başlığı</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Derz dolgusu yapılmamış ve karter su kaçağı var"
                  value={newPunch.title}
                  onChange={(e) => setNewPunch({ ...newPunch, title: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sorumlu Taşeron / Personel</label>
                  <PartySelectDropdown
                    value={newPunch.assignedSubcontractor || ''}
                    onChange={(val) => setNewPunch({ ...newPunch, assignedSubcontractor: val })}
                    subcontractors={activeSubcontractors}
                    personnel={activePersonnel}
                    inputBg={inputBg}
                    textTitle={textTitle}
                    textSub={textSub}
                    isDarkMode={isDarkMode}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Önem Derecesi</label>
                  <select
                    value={newPunch.severity}
                    onChange={(e) => setNewPunch({ ...newPunch, severity: e.target.value as any })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="CRITICAL">🚨 KRİTİK</option>
                    <option value="MAJOR">⚠️ STANDART</option>
                    <option value="MINOR">🔹 HAFİF</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Giderme Termini Tarihi</label>
                <input
                  type="date"
                  required
                  min={getTodayIsoString()}
                  value={newPunch.dueDate || getTodayIsoString()}
                  onChange={(e) => setNewPunch({ ...newPunch, dueDate: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddPunchModal(false)} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-extrabold shadow-md">
                  Kusur Kaydını Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 4: YENİ İMALAT ONAY FORMU (QA/QC) EKLENMESİ */}
      {showAddChecklistModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>📋 Yeni İmalat Onay Formu Ekle (QA/QC)</h3>
              <button onClick={() => setShowAddChecklistModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleChecklistFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Şantiye Seçin</label>
                <select
                  value={newChecklist.projectId}
                  onChange={(e) => setNewChecklist({ ...newChecklist, projectId: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>İmalat Lokasyonu</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: A Blok 5. Kat Kolon & Perde Kalıbı"
                  value={newChecklist.location}
                  onChange={(e) => setNewChecklist({ ...newChecklist, location: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Kontrol Tipi</label>
                  <select
                    value={newChecklist.inspectionType}
                    onChange={(e) => setNewChecklist({ ...newChecklist, inspectionType: e.target.value as any })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="KALIP">KALIP</option>
                    <option value="DONATI">DONATI</option>
                    <option value="BETON_DÖKÜM">BETON DÖKÜM İZNİ</option>
                    <option value="SU_YALITIMI">SU YALITIMI</option>
                    <option value="TESİSAT">TESİSAT</option>
                  </select>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Denetleyen Mühendis</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Müh. Mehmet Yılmaz"
                    value={newChecklist.inspectorName}
                    onChange={(e) => setNewChecklist({ ...newChecklist, inspectorName: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Toplam Madde Sayısı</label>
                  <input
                    type="number"
                    required
                    value={newChecklist.itemsChecked || ''}
                    onChange={(e) => setNewChecklist({ ...newChecklist, itemsChecked: Number(e.target.value) })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Uygun Geçen Madde</label>
                  <input
                    type="number"
                    required
                    value={newChecklist.itemsPassed || ''}
                    onChange={(e) => setNewChecklist({ ...newChecklist, itemsPassed: Number(e.target.value) })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Mühendis Notları & İzin Şartları</label>
                <input
                  type="text"
                  placeholder="Örn: Kalıp şakülünde, beton dökümüne izin verildi."
                  value={newChecklist.notes}
                  onChange={(e) => setNewChecklist({ ...newChecklist, notes: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddChecklistModal(false)} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-extrabold shadow-md">
                  Onay Formunu Kaydet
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
