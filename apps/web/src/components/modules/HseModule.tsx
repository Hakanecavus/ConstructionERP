'use client';

import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Plus,
  Filter,
  X,
  Printer,
  FileSpreadsheet,
  Eye,
  Camera,
  UserCheck,
  HardHat,
  MapPin,
  Calendar,
  AlertCircle,
  FileText,
  Check,
  Edit,
  Trash2,
  RotateCcw,
  Sliders,
  MessageSquare,
} from 'lucide-react';
import { exportToCSV, exportToPDFPrint } from '../../utils/exportUtils';
import { getTodayIsoString } from '../../utils/dateUtils';
import { CustomRole, hasPermission } from '../../types/rbac';
import { AlertModal } from '../modals/AlertModal';
import { PartySelectDropdown } from '../common/PartySelectDropdown';

const getOneWeekFutureIsoString = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split('T')[0];
};

export interface HseActionLog {
  id: string;
  authorName: string;
  authorRole: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  note: string;
  timestamp: string;
}

export interface HseInspection {
  id: string;
  projectId: string;
  projectName: string;
  location: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  assignedTo: string;
  photoUrl?: string;
  targetResolutionDate: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
  actionNotes?: string;
  actionLogs?: HseActionLog[];
  isCancelled?: boolean;
}

export interface PersonnelKkd {
  id: string;
  personnelName: string;
  trade: string;
  projectName: string;
  equipments: string[];
  issueDate: string;
  trainingStatus: string;
  isCancelled?: boolean;
}

interface HseModuleProps {
  inspections?: HseInspection[];
  kkdList?: PersonnelKkd[];
  projects?: any[];
  personnelList?: any[];
  kkdEquipmentTypes?: string[];
  currentUserRole?: string;
  customRoles?: CustomRole[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  handleAddInspection?: (inspection: HseInspection) => void;
  handleUpdateInspection?: (inspection: HseInspection) => void;
  handleUpdateInspectionStatus?: (id: string, status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED', notes?: string, authorName?: string, authorRole?: string) => void;
  handleSoftDeleteInspection?: (id: string) => void;
  handleRestoreInspection?: (id: string) => void;
  handleAddKkd?: (kkd: PersonnelKkd) => void;
  handleUpdateKkd?: (kkd: PersonnelKkd) => void;
  handleSoftDeleteKkd?: (id: string) => void;
  handleRestoreKkd?: (id: string) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
}

const INITIAL_HSE_INSPECTIONS: HseInspection[] = [];
const INITIAL_KKD_LIST: PersonnelKkd[] = [];

export const HseModule: React.FC<HseModuleProps> = ({
  inspections: propInspections = [],
  kkdList: propKkdList = [],
  projects = [],
  personnelList = [],
  kkdEquipmentTypes = [],
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  selectedProjectId = 'ALL',
  activeSelectedProjectName = 'Tüm Projeler',
  handleAddInspection = () => {},
  handleUpdateInspection = () => {},
  handleUpdateInspectionStatus = () => {},
  handleSoftDeleteInspection = () => {},
  handleRestoreInspection = () => {},
  handleAddKkd = () => {},
  handleUpdateKkd = () => {},
  handleSoftDeleteKkd = () => {},
  handleRestoreKkd = () => {},
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  badgeCoral = 'bg-amber-500/20 text-amber-400',
  badgeGreen = 'bg-emerald-500/20 text-emerald-400',
  badgeRose = 'bg-rose-500/20 text-rose-400',
}) => {
  const [localInspections, setLocalInspections] = useState<HseInspection[]>(() => {
    if (propInspections && propInspections.length > 0) return propInspections;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_hse_inspections');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });

  const [localKkdList, setLocalKkdList] = useState<PersonnelKkd[]>(() => {
    if (propKkdList && propKkdList.length > 0) return propKkdList;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_hse_kkd');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_hse_inspections', JSON.stringify(localInspections));
    }
  }, [localInspections]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_hse_kkd', JSON.stringify(localKkdList));
    }
  }, [localKkdList]);

  const onSoftDeleteInspection = (id: string) => {
    setLocalInspections((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isCancelled: true } : item))
    );
    if (handleSoftDeleteInspection) {
      handleSoftDeleteInspection(id);
    }
  };

  const onRestoreInspection = (id: string) => {
    setLocalInspections((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isCancelled: false } : item))
    );
    if (handleRestoreInspection) {
      handleRestoreInspection(id);
    }
  };

  const onSoftDeleteKkd = (id: string) => {
    setLocalKkdList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isCancelled: true } : item))
    );
    if (handleSoftDeleteKkd) {
      handleSoftDeleteKkd(id);
    }
  };

  const onRestoreKkd = (id: string) => {
    setLocalKkdList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isCancelled: false } : item))
    );
    if (handleRestoreKkd) {
      handleRestoreKkd(id);
    }
  };

  const isHseAuthority = currentUserRole === 'HSE_SPECIALIST' || currentUserRole === 'IT_ADMIN';
  const currentRoleTitle =
    currentUserRole === 'HSE_SPECIALIST'
      ? 'İSG Uzmanı'
      : currentUserRole === 'SITE_MANAGER'
      ? 'Şantiye Şefi'
      : currentUserRole === 'ARCHITECT'
      ? 'Şantiye Mimarı'
      : currentUserRole === 'PURCHASING'
      ? 'Satınalma Müdürü'
      : 'Sistem Yöneticisi';

  const [subTab, setSubTab] = useState<'INSPECTIONS' | 'KKD'>('INSPECTIONS');
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [showCancelled, setShowCancelled] = useState(false);

  const [showAddInspectionModal, setShowAddInspectionModal] = useState(false);
  const [editingInspection, setEditingInspection] = useState<HseInspection | null>(null);

  const [showAddKkdModal, setShowAddKkdModal] = useState(false);
  const [editingKkd, setEditingKkd] = useState<PersonnelKkd | null>(null);

  const [selectedInspectionDetail, setSelectedInspectionDetail] = useState<HseInspection | null>(null);
  const [draftDetailStatus, setDraftDetailStatus] = useState<'OPEN' | 'IN_PROGRESS' | 'RESOLVED'>('OPEN');
  const [draftActionNotes, setDraftActionNotes] = useState<string>('');
  const [showConfirmStatusModal, setShowConfirmStatusModal] = useState<boolean>(false);

  const AVAILABLE_KKD_ITEMS =
    kkdEquipmentTypes && kkdEquipmentTypes.length > 0
      ? kkdEquipmentTypes
      : [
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
        ];

  const [newInspection, setNewInspection] = useState<Partial<HseInspection>>({
    projectId: projects[0]?.id || 'proj-1',
    location: '',
    riskLevel: 'HIGH',
    description: '',
    assignedTo: 'Özdemir İzolasyon Ltd.',
    photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?w=600&auto=format&fit=crop&q=80',
    targetResolutionDate: typeof window !== 'undefined' ? getTodayIsoString() : '2026-09-06',
  });

  const [selectedPersonnelIdForKkd, setSelectedPersonnelIdForKkd] = useState<string>('');
  const [selectedEquipmentsCheck, setSelectedEquipmentsCheck] = useState<string[]>([
    'Baret (Sarı/Beyaz/Mavi)',
    'Fosforlu Reflektörlü Yelek',
    'İş Ayakkabısı (Çelik Burunlu)',
  ]);
  const [kkdIssueDate, setKkdIssueDate] = useState<string>(() => (typeof window !== 'undefined' ? getTodayIsoString() : '2026-09-06'));
  const [kkdTrainingStatus, setKkdTrainingStatus] = useState<string>('İSG İşe Giriş Eğitimi Tamamlandı & İmzalandı');

  const filteredInspections = localInspections.filter((insp) => {
    const matchCancelled = showCancelled ? true : !insp.isCancelled;
    const matchProject = selectedProjectId === 'ALL' || insp.projectId === selectedProjectId;
    const matchRisk = riskFilter === 'ALL' || insp.riskLevel === riskFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      insp.location.toLowerCase().includes(q) ||
      insp.description.toLowerCase().includes(q) ||
      insp.assignedTo.toLowerCase().includes(q);

    return matchCancelled && matchProject && matchRisk && matchQuery;
  });

  const filteredKkd = localKkdList.filter((kkd) => {
    const matchCancelled = showCancelled ? true : !kkd.isCancelled;
    const matchProject = selectedProjectId === 'ALL' || projects.find((p) => p.name === kkd.projectName)?.id === selectedProjectId;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery = !q || kkd.personnelName.toLowerCase().includes(q) || kkd.trade.toLowerCase().includes(q);
    return matchCancelled && matchProject && matchQuery;
  });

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

  const getReporterName = () => {
    if (typeof window !== 'undefined') {
      try {
        const u = localStorage.getItem('user');
        if (u) {
          const parsed = JSON.parse(u);
          return parsed.name || parsed.fullName || parsed.username || 'Hakan Emre Çavuş';
        }
      } catch (e) {}
    }
    return 'Hakan Emre Çavuş';
  };

  const handleInspectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInspection.location || !newInspection.description) return;

    const todayIso = getTodayIsoString();
    if (newInspection.targetResolutionDate && newInspection.targetResolutionDate < todayIso) {
      setAlertModalConfig({
        isOpen: true,
        title: 'Geçersiz Hedef Çözüm Tarihi',
        message: `Hedef çözüm tarihi geçmiş bir tarih (${newInspection.targetResolutionDate}) olamaz. Lütfen bugün (${todayIso}) veya ileri bir tarih seçiniz.`,
        variant: 'warning',
      });
      return;
    }

    const reporterName = getReporterName();
    const targetProj = projects.find((p) => p.id === newInspection.projectId) || projects[0] || { id: 'proj-1', name: 'Maslak Towers Projesi' };

    if (editingInspection) {
      const updated: HseInspection = {
        ...editingInspection,
        projectId: targetProj.id,
        projectName: targetProj.name,
        location: newInspection.location || editingInspection.location,
        riskLevel: newInspection.riskLevel || editingInspection.riskLevel,
        status: newInspection.status || editingInspection.status,
        description: newInspection.description || editingInspection.description,
        assignedTo: newInspection.assignedTo || editingInspection.assignedTo,
        photoUrl: newInspection.photoUrl || editingInspection.photoUrl,
        targetResolutionDate: newInspection.targetResolutionDate || editingInspection.targetResolutionDate,
      };
      setLocalInspections((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      handleUpdateInspection(updated);
      setEditingInspection(null);
    } else {
      const created: HseInspection = {
        id: `hse-${Date.now()}`,
        projectId: targetProj.id,
        projectName: targetProj.name,
        location: newInspection.location,
        riskLevel: newInspection.riskLevel || 'HIGH',
        description: newInspection.description,
        assignedTo: newInspection.assignedTo || 'Sözleşmeli Taşeron',
        photoUrl: newInspection.photoUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?w=600&auto=format&fit=crop&q=80',
        targetResolutionDate: newInspection.targetResolutionDate || getTodayIsoString(),
        status: newInspection.status || 'OPEN',
        createdAt: getTodayIsoString(),
        actionLogs: [
          {
            id: `log-${Date.now()}`,
            authorName: reporterName,
            authorRole: currentRoleTitle,
            status: newInspection.status || 'OPEN',
            note: 'Yeni İSG ihlal tespiti oluşturuldu.',
            timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          },
        ],
        isCancelled: false,
      };
      setLocalInspections((prev) => [created, ...prev]);
      handleAddInspection(created);
    }
    setShowAddInspectionModal(false);
  };

  const handleKkdSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const maxAllowed = getOneWeekFutureIsoString();
    if (kkdIssueDate > maxAllowed) {
      setAlertModalConfig({
        isOpen: true,
        title: 'Geçersiz Teslim Tarihi',
        message: `Zimmet teslim tarihi en fazla 1 hafta sonrası (${maxAllowed}) olarak seçilebilir.`,
        variant: 'warning',
      });
      return;
    }

    if (editingKkd) {
      const updated: PersonnelKkd = {
        ...editingKkd,
        equipments: selectedEquipmentsCheck,
        issueDate: kkdIssueDate || getTodayIsoString(),
        trainingStatus: kkdTrainingStatus,
      };
      setLocalKkdList((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      handleUpdateKkd(updated);
      setEditingKkd(null);
    } else {
      const selectedPerson = personnelList.find((p) => p.id === selectedPersonnelIdForKkd) || personnelList[0];
      const created: PersonnelKkd = {
        id: `kkd-${Date.now()}`,
        personnelName: selectedPerson ? selectedPerson.fullName : 'Saha Personeli',
        trade: selectedPerson ? selectedPerson.trade : 'Saha Personeli',
        projectName: selectedPerson ? (selectedPerson.projectName || 'Maslak Towers Projesi') : (projects[0]?.name || 'Maslak Towers Projesi'),
        equipments: selectedEquipmentsCheck.length > 0 ? selectedEquipmentsCheck : ['Baret', 'Yelek', 'İş Ayakkabısı'],
        issueDate: kkdIssueDate || getTodayIsoString(),
        trainingStatus: kkdTrainingStatus || 'İSG İşe Giriş Eğitimi Tamamlandı',
        isCancelled: false,
      };
      setLocalKkdList((prev) => [created, ...prev]);
      handleAddKkd(created);
    }
    setShowAddKkdModal(false);
  };

  const openEditInspectionModal = (insp: HseInspection) => {
    setEditingInspection(insp);
    setNewInspection({
      projectId: insp.projectId,
      location: insp.location,
      riskLevel: insp.riskLevel,
      status: insp.status,
      description: insp.description,
      assignedTo: insp.assignedTo,
      photoUrl: insp.photoUrl,
      targetResolutionDate: insp.targetResolutionDate,
    });
    setShowAddInspectionModal(true);
  };

  const openEditKkdModal = (kkd: PersonnelKkd) => {
    setEditingKkd(kkd);
    setSelectedEquipmentsCheck(kkd.equipments || []);
    setKkdIssueDate(kkd.issueDate);
    setKkdTrainingStatus(kkd.trainingStatus);
    setShowAddKkdModal(true);
  };

  const toggleEquipmentCheck = (item: string) => {
    if (selectedEquipmentsCheck.includes(item)) {
      setSelectedEquipmentsCheck(selectedEquipmentsCheck.filter((i) => i !== item));
    } else {
      setSelectedEquipmentsCheck([...selectedEquipmentsCheck, item]);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Şantiye', 'Konum / İhlal Alanı', 'Risk Seviyesi', 'Açıklama', 'Sorumlu Atanan', 'Hedef Çözüm Tarihi', 'Durum'];
    const rows = filteredInspections.map((i) => [
      i.projectName,
      i.location,
      i.riskLevel === 'CRITICAL' ? 'KRİTİK' : i.riskLevel === 'HIGH' ? 'YÜKSEK' : i.riskLevel === 'MEDIUM' ? 'ORTA' : 'DÜŞÜK',
      i.description,
      i.assignedTo,
      i.targetResolutionDate,
      i.status === 'RESOLVED' ? 'Çözüldü' : i.status === 'IN_PROGRESS' ? 'Gideriliyor' : 'Açık İhlal',
    ]);
    exportToCSV('ISG_Saha_Denetim_Raporu', headers, rows);
  };

  // Export PDF
  const handleExportPDF = () => {
    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Şantiye</th>
            <th>İhlal Konumu</th>
            <th>Risk Seviyesi</th>
            <th>Uygunsuzluk Açıklaması</th>
            <th>Sorumlu Atanan</th>
            <th>Hedef Çözüm</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>
          ${filteredInspections
            .map(
              (i) => `
            <tr>
              <td>${i.projectName}</td>
              <td><b>${i.location}</b></td>
              <td><b style="color: ${i.riskLevel === 'CRITICAL' ? '#dc2626' : i.riskLevel === 'HIGH' ? '#ea580c' : '#d97706'};">${i.riskLevel}</b></td>
              <td>${i.description}</td>
              <td>${i.assignedTo}</td>
              <td>${i.targetResolutionDate}</td>
              <td>${i.status === 'RESOLVED' ? '✅ Çözüldü' : i.status === 'IN_PROGRESS' ? '⚙️ Gideriliyor' : '🚨 Açık İhlal'}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;
    exportToPDFPrint('İSG Saha Uygunsuzluk & DÖF Denetim Raporu', htmlTable);
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <span>İSG (İş Sağlığı ve Güvenliği) & Saha Denetimi</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            {selectedProjectId === 'ALL'
              ? 'Tüm şantiyelerdeki fotoğraflı DÖF ihlal kayıtları, risk seviyeleri, KKD zimmet takibi ve İSG eğitim kayıtları.'
              : `${activeSelectedProjectName || 'Seçili Şantiye'} şantiyesine ait saha iş güvenliği denetim raporları.`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {subTab === 'INSPECTIONS' && hasPermission(currentUserRole, 'hse:create_inspection', customRoles) && (
            <button
              onClick={() => {
                setEditingInspection(null);
                setNewInspection({
                  projectId: projects[0]?.id || 'proj-1',
                  location: '',
                  riskLevel: 'HIGH',
                  description: '',
                  assignedTo: 'Özdemir İzolasyon Ltd.',
                  photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?w=600&auto=format&fit=crop&q=80',
                  targetResolutionDate: getTodayIsoString(),
                });
                setShowAddInspectionModal(true);
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ İSG İhlal / DÖF Kaydı</span>
            </button>
          )}

          {subTab === 'KKD' && (
            <button
              onClick={() => {
                setEditingKkd(null);
                if (personnelList.length > 0) {
                  setSelectedPersonnelIdForKkd(personnelList[0].id);
                }
                setKkdIssueDate(getTodayIsoString());
                setShowAddKkdModal(true);
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
            >
              <HardHat className="w-4 h-4 text-white" />
              <span>+ KKD Zimmet Kaydı</span>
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
            onClick={() => setSubTab('INSPECTIONS')}
            className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
              subTab === 'INSPECTIONS'
                ? 'border-amber-500 text-amber-500'
                : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            <span>🚨 Saha Uygunsuzluk & DÖF Kayıtları</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              {filteredInspections.length}
            </span>
          </button>

          <button
            onClick={() => setSubTab('KKD')}
            className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 ${
              subTab === 'KKD'
                ? 'border-amber-500 text-amber-500'
                : `border-transparent ${textSub} hover:${textTitle}`
            }`}
          >
            <HardHat className="w-4 h-4" />
            <span>🦺 KKD Zimmet & İSG Eğitim Takibi</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/30">
              {filteredKkd.length}
            </span>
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

      {/* SEARCH TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-96">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder={subTab === 'INSPECTIONS' ? 'Konum, ihlal tanımı veya sorumlu firma ile ara...' : 'Personel adı veya branş ile ara...'}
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

        {subTab === 'INSPECTIONS' && (
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
            >
              <option value="ALL">🌐 Tüm Risk Seviyeleri</option>
              <option value="CRITICAL">🔴 KRİTİK RİSK</option>
              <option value="HIGH">🟠 YÜKSEK RİSK</option>
              <option value="MEDIUM">🟡 ORTA RİSK</option>
              <option value="LOW">🟢 DÜŞÜK RİSK</option>
            </select>
          </div>
        )}
      </div>

      {/* SUB-TAB 1: İSG İHLAL TABLOSU */}
      {subTab === 'INSPECTIONS' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="p-4">Risk Seviyesi</th>
                <th className="p-4">Şantiye & İhlal Konumu</th>
                <th className="p-4">Uygunsuzluk Tanımı</th>
                <th className="p-4">Sorumlu Atanan</th>
                <th className="p-4">Hedef Çözüm Tarihi</th>
                <th className="p-4">Durum</th>
                <th className="p-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredInspections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun İSG ihlal kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredInspections.map((insp) => (
                  <tr key={insp.id} className={`transition-colors ${insp.isCancelled ? 'opacity-50 bg-rose-500/5' : isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className="p-4 whitespace-nowrap">
                      {insp.isCancelled ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-500 text-[10px] font-bold line-through">
                          🗑️ Silindi (Soft Delete)
                        </span>
                      ) : insp.riskLevel === 'CRITICAL' ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px] font-black animate-pulse">
                          🔴 KRİTİK RİSK
                        </span>
                      ) : insp.riskLevel === 'HIGH' ? (
                        <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-black">
                          🟠 YÜKSEK RİSK
                        </span>
                      ) : insp.riskLevel === 'MEDIUM' ? (
                        <span className="px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 text-[10px] font-bold">
                          🟡 ORTA RİSK
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                          🟢 DÜŞÜK RİSK
                        </span>
                      )}
                    </td>
                    <td className={`p-4 font-bold ${textTitle} ${insp.isCancelled ? 'line-through' : ''}`}>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-500" />
                        <span>{insp.location}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium">{insp.projectName}</div>
                    </td>
                    <td className={`p-4 max-w-xs truncate font-semibold ${textSub} ${insp.isCancelled ? 'line-through' : ''}`} title={insp.description}>
                      {insp.description}
                    </td>
                    <td className={`p-4 font-bold ${textTitle}`}>
                      👤 {insp.assignedTo}
                    </td>
                    <td className="p-4 font-mono text-xs font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                      📅 {insp.targetResolutionDate}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {insp.status === 'RESOLVED' ? (
                        <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-emerald-500/30">
                          ✅ İhlal Giderildi
                        </span>
                      ) : insp.status === 'IN_PROGRESS' ? (
                        <span className="bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-sky-500/30">
                          ⚙️ Gideriliyor
                        </span>
                      ) : (
                        <span className="bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-rose-500/30">
                          🚨 Açık İhlal
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedInspectionDetail(insp);
                            setDraftDetailStatus(insp.status);
                            setDraftActionNotes('');
                          }}
                          className={`p-1.5 rounded-xl border transition-colors ${
                            isDarkMode ? 'bg-slate-800 border-slate-700 text-sky-400 hover:bg-slate-700' : 'bg-sky-50 border-sky-300 text-sky-700 hover:bg-sky-100'
                          }`}
                          title="Fotoğraflı Detayı Görüntüle & Aksiyon Geçmişi"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {!insp.isCancelled && (
                          <button
                            onClick={() => openEditInspectionModal(insp)}
                            className={`p-1.5 rounded-xl border transition-colors ${
                              isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                            }`}
                            title="İHS Kaydını Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}

                        {insp.isCancelled ? (
                          <button
                            onClick={() => onRestoreInspection(insp.id)}
                            className="p-1.5 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                            title="Kaydı Geri Yükle"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onSoftDeleteInspection(insp.id)}
                            className="p-1.5 rounded-xl border bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
                            title="Kaydı Sil (Soft Delete)"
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

      {/* SUB-TAB 2: KKD ZİMMET TABLOSU */}
      {subTab === 'KKD' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="p-4">Personel Adı & Branş</th>
                <th className="p-4">Şantiye</th>
                <th className="p-4">Zimmetlenen KKD Ekipmanları</th>
                <th className="p-4">Teslim Tarihi</th>
                <th className="p-4">İSG Eğitim Durumu</th>
                <th className="p-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredKkd.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun KKD zimmet kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredKkd.map((k) => (
                  <tr key={k.id} className={`transition-colors ${k.isCancelled ? 'opacity-50 bg-rose-500/5' : isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className={`p-4 font-bold ${textTitle} ${k.isCancelled ? 'line-through' : ''}`}>
                      <div className="flex items-center gap-1.5">
                        <HardHat className="w-3.5 h-3.5 text-amber-500" />
                        <span>{k.personnelName}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium">{k.trade}</div>
                    </td>
                    <td className={`p-4 font-semibold ${textSub}`}>{k.projectName}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {k.equipments.map((eq, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-[10px] font-bold">
                            🦺 {eq}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className={`p-4 font-mono text-xs font-bold ${textTitle} whitespace-nowrap`}>📅 {k.issueDate}</td>
                    <td className="p-4 font-semibold text-emerald-600 dark:text-emerald-400">✓ {k.trainingStatus}</td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {!k.isCancelled && (
                          <button
                            onClick={() => openEditKkdModal(k)}
                            className={`p-1.5 rounded-xl border transition-colors ${
                              isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                            }`}
                            title="Zimmet Kaydını Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}

                        {k.isCancelled ? (
                          <button
                            onClick={() => onRestoreKkd(k.id)}
                            className="p-1.5 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                            title="Zimmet Kaydını Geri Yükle"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onSoftDeleteKkd(k.id)}
                            className="p-1.5 rounded-xl border bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
                            title="Zimmet Kaydını Sil (Soft Delete)"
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

      {/* POPUP MODAL 1: İSG İHLAL DETAY, AUDIT GEÇMİŞİ & DURUM GÜNCELLEME */}
      {selectedInspectionDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-xl overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-white font-black shadow-md">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>İSG Uygunsuzluk & DÖF Detayı</h3>
                  <p className={`text-xs ${textSub}`}>{selectedInspectionDetail.location} • {selectedInspectionDetail.projectName}</p>
                </div>
              </div>

              <button onClick={() => setSelectedInspectionDetail(null)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              {selectedInspectionDetail.photoUrl && (
                <div className="rounded-2xl border border-slate-800 overflow-hidden relative group">
                  <img src={selectedInspectionDetail.photoUrl} alt="İSG İhlal Fotoğrafı" className="w-full h-44 object-cover" />
                  <div className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-white flex items-center gap-1">
                    <Camera className="w-3 h-3 text-amber-500" />
                    <span>Saha Tespit Fotoğrafı</span>
                  </div>
                </div>
              )}

              <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'} space-y-2`}>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Risk Derecesi:</span>
                  <span className="font-extrabold uppercase">
                    {selectedInspectionDetail.riskLevel === 'CRITICAL' ? (
                      <span className="text-rose-600 dark:text-rose-400 font-black">🔴 KRİTİK RİSK</span>
                    ) : selectedInspectionDetail.riskLevel === 'HIGH' ? (
                      <span className="text-amber-600 dark:text-amber-400 font-black">🟠 YÜKSEK RİSK</span>
                    ) : selectedInspectionDetail.riskLevel === 'MEDIUM' ? (
                      <span className="text-sky-600 dark:text-sky-400 font-black">🟡 ORTA RİSK</span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400 font-black">🟢 DÜŞÜK RİSK</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Sorumlu Atanan:</span>
                  <span className={`font-bold ${textTitle}`}>👤 {selectedInspectionDetail.assignedTo}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Hedef Çözüm Tarihi:</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-400">📅 {selectedInspectionDetail.targetResolutionDate}</span>
                </div>
              </div>

              <div>
                <h4 className={`font-bold ${textSub} mb-1`}>Uygunsuzluk Tanımı / Açıklaması:</h4>
                <p className={`p-3 rounded-xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/60 text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-800'} font-semibold`}>
                  {selectedInspectionDetail.description}
                </p>
              </div>

              {/* FULL HISTORICAL AUDIT TRAIL OF COMMENTS (TÜM AKSİYON & RED/GİDERME GEÇMİŞİ) */}
              <div className="space-y-2 pt-1">
                <h4 className={`font-extrabold text-xs flex items-center gap-1.5 ${textSub}`}>
                  <MessageSquare className="w-4 h-4 text-sky-500" />
                  <span>💬 İSG İhlal & Çözüm Geçmişi ({selectedInspectionDetail.actionLogs?.length || 0})</span>
                </h4>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {(!selectedInspectionDetail.actionLogs || selectedInspectionDetail.actionLogs.length === 0) ? (
                    <div className={`p-3 rounded-xl border text-center text-slate-400 text-[11px] font-medium ${isDarkMode ? 'border-slate-800 bg-slate-900/30' : 'border-slate-200 bg-slate-50'}`}>
                      Henüz geçmiş aksiyon kaydı bulunmuyor.
                    </div>
                  ) : (
                    selectedInspectionDetail.actionLogs.map((log) => (
                      <div key={log.id} className={`p-3 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50'} space-y-1.5 text-xs`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-bold">
                            <span className={textTitle}>👤 {log.authorName}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-500 dark:text-slate-400 font-semibold border border-slate-500/20">
                              {log.authorRole}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">🕒 {log.timestamp}</span>
                        </div>

                        <div className="flex items-start justify-between gap-2 pt-0.5">
                          <p className={`text-[11px] font-semibold flex-1 ${log.status === 'OPEN' ? 'text-rose-600 dark:text-rose-400' : log.status === 'RESOLVED' ? 'text-emerald-600 dark:text-emerald-400' : 'text-sky-600 dark:text-sky-400'}`}>
                            "{log.note}"
                          </p>
                          <span className="text-[10px] font-black shrink-0">
                            {log.status === 'RESOLVED' ? '✅ İhlal Giderildi' : log.status === 'IN_PROGRESS' ? '⚙️ Gideriliyor' : '🚨 Yeniden Açıldı'}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* MANDATORY STATUS UPDATE & ACTION NOTES BLOCK WITH ISG ROLE ENFORCEMENT */}
              {selectedInspectionDetail.status === 'RESOLVED' && !isHseAuthority ? (
                <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 shrink-0 text-amber-500" />
                  <div>
                    <div className="font-extrabold text-amber-800 dark:text-amber-300">🔒 İhlal Giderildi (Kapatıldı)</div>
                    <p className="text-[11px] opacity-90 font-medium mt-0.5">
                      Giderilmiş bir İSG ihlalini sahada denetleyip tekrar açma (reddetme) yetkisi <b>yalnızca İSG Uzmanı / IT Admin</b> rolündedir.
                    </p>
                  </div>
                </div>
              ) : (
                <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-amber-500/30 bg-amber-500/5' : 'border-amber-300 bg-amber-50'} space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-amber-600 dark:text-amber-400 text-xs flex items-center gap-1.5">
                      <Sliders className="w-4 h-4" />
                      <span>Yeni Durum Seçimi:</span>
                    </span>
                    <select
                      value={draftDetailStatus}
                      onChange={(e) => setDraftDetailStatus(e.target.value as any)}
                      className={`text-xs font-black rounded-xl px-3 py-1.5 border cursor-pointer focus:outline-none ${
                        draftDetailStatus === 'RESOLVED'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          : draftDetailStatus === 'IN_PROGRESS'
                          ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                      }`}
                    >
                      <option value="OPEN">🚨 Açık İhlal (Reddet / Yeniden Aç)</option>
                      <option value="IN_PROGRESS">⚙️ Gideriliyor (Aksiyon Alınıyor)</option>
                      <option value="RESOLVED">✅ İhlal Giderildi (Çözüldü)</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block mb-1 text-[11px] font-bold ${textSub}`}>
                      {selectedInspectionDetail.status === 'RESOLVED' && draftDetailStatus !== 'RESOLVED'
                        ? '⚠️ Yeniden Açma / Reddetme Gerekçesi (İSG İnceleme Notu - Zorunlu)'
                        : 'Saha Aksiyonu / Çözüm Notunuz'}
                    </label>
                    <input
                      type="text"
                      required={selectedInspectionDetail.status === 'RESOLVED' && draftDetailStatus !== 'RESOLVED'}
                      placeholder={
                        selectedInspectionDetail.status === 'RESOLVED' && draftDetailStatus !== 'RESOLVED'
                          ? 'Örn: Saha kontrol edildi, korkuluklar yetersiz. İvedilikle düzeltilmeli.'
                          : 'Örn: Emniyet kemerleri taktırıldı, kalıp iskelesi sağlamlaştırıldı.'
                      }
                      value={draftActionNotes}
                      onChange={(e) => setDraftActionNotes(e.target.value)}
                      className={`w-full rounded-xl px-3 py-1.5 border text-xs font-semibold ${inputBg}`}
                    />
                  </div>

                  {(draftDetailStatus !== selectedInspectionDetail.status || draftActionNotes.trim().length > 0) && (
                    <button
                      type="button"
                      disabled={selectedInspectionDetail.status === 'RESOLVED' && draftDetailStatus !== 'RESOLVED' && !draftActionNotes.trim()}
                      onClick={() => setShowConfirmStatusModal(true)}
                      className={`w-full py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all ${
                        selectedInspectionDetail.status === 'RESOLVED' && draftDetailStatus !== 'RESOLVED' && !draftActionNotes.trim()
                          ? 'opacity-50 cursor-not-allowed'
                          : 'hover:opacity-90 animate-pulse'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>💾 Yeni Yorumu & Durumu Kaydet</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className={`p-4 border-t flex justify-end ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button onClick={() => setSelectedInspectionDetail(null)} className={`px-5 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION DIALOG MODAL (EVET / HAYIR SEÇENEKLİ) */}
      {showConfirmStatusModal && selectedInspectionDetail && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4 ${cardBg}`}>
            <div className="flex items-center gap-3 text-amber-500">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-black shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className={`font-black text-base ${textTitle}`}>İSG Yorum & Durum Kayıt Onayı</h4>
                <p className={`text-xs ${textSub}`}>Lütfen işlemi onaylayın</p>
              </div>
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'} space-y-2 text-xs font-semibold`}>
              <p className={textTitle}>
                Aşağıdaki durum güncellemesi ve yorum geçmişe eklenecek:
              </p>
              <div className="flex items-center gap-2 pt-1 font-mono font-bold">
                <span className="px-2.5 py-1 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/30 text-[11px]">
                  {selectedInspectionDetail.status === 'OPEN' ? '🚨 Açık İhlal' : selectedInspectionDetail.status === 'IN_PROGRESS' ? '⚙️ Gideriliyor' : '✅ İhlal Giderildi'}
                </span>
                <span>➔</span>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[11px]">
                  {draftDetailStatus === 'OPEN' ? '🚨 Açık İhlal' : draftDetailStatus === 'IN_PROGRESS' ? '⚙️ Gideriliyor' : '✅ İhlal Giderildi'}
                </span>
              </div>
              {draftActionNotes && (
                <div className="pt-1.5 text-[11px] text-sky-600 dark:text-sky-400 font-bold">
                  Yazar: {currentRoleTitle} ({getReporterName()})<br/>
                  Yorum: "{draftActionNotes}"
                </div>
              )}
              <p className="text-[11px] text-amber-600 dark:text-amber-400 font-extrabold pt-2">
                Bu yorumu geçmişe ekleyip durumu güncellemek istiyor musunuz?
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowConfirmStatusModal(false)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}
              >
                ❌ Hayır, İptal Et
              </button>
              <button
                type="button"
                onClick={() => {
                  const newLog: HseActionLog = {
                    id: `log-${Date.now()}`,
                    authorName: getReporterName(),
                    authorRole: currentRoleTitle,
                    status: draftDetailStatus,
                    note: draftActionNotes || 'Durum güncellendi.',
                    timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
                  };

                  const updatedLogs = [newLog, ...(selectedInspectionDetail.actionLogs || [])];

                  setLocalInspections((prev) =>
                    prev.map((item) =>
                      item.id === selectedInspectionDetail.id
                        ? {
                            ...item,
                            status: draftDetailStatus,
                            actionNotes: draftActionNotes,
                            actionLogs: updatedLogs,
                          }
                        : item
                    )
                  );

                  if (handleUpdateInspectionStatus) {
                    handleUpdateInspectionStatus(
                      selectedInspectionDetail.id,
                      draftDetailStatus,
                      draftActionNotes,
                      getReporterName(),
                      currentRoleTitle
                    );
                  }

                  setSelectedInspectionDetail({
                    ...selectedInspectionDetail,
                    status: draftDetailStatus,
                    actionNotes: draftActionNotes,
                    actionLogs: updatedLogs,
                  });
                  setDraftActionNotes('');
                  setShowConfirmStatusModal(false);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-extrabold text-xs shadow-md hover:opacity-90 transition-all flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>✅ Evet, Kaydet ve Ekle</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: İSG İHLAL EKLE / DÜZENLE */}
      {showAddInspectionModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>
                {editingInspection ? '✏️ İSG Kaydını Düzenle' : '🚨 Yeni İSG Uygunsuzluk & DÖF Kaydı'}
              </h3>
              <button onClick={() => setShowAddInspectionModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInspectionSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Şantiye Seçin</label>
                <select
                  value={newInspection.projectId}
                  onChange={(e) => setNewInspection({ ...newInspection, projectId: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>İhlal Konumu / Bölgesi</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: A Blok 4. Kat Kolon Kalıbı Çevresi"
                  value={newInspection.location}
                  onChange={(e) => setNewInspection({ ...newInspection, location: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Risk Seviyesi</label>
                  <select
                    value={newInspection.riskLevel}
                    onChange={(e) => setNewInspection({ ...newInspection, riskLevel: e.target.value as any })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="CRITICAL">🔴 KRİTİK</option>
                    <option value="HIGH">🟠 YÜKSEK</option>
                    <option value="MEDIUM">🟡 ORTA</option>
                    <option value="LOW">🟢 DÜŞÜK</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Hedef Çözüm Tarihi</label>
                  <input
                    type="date"
                    min={getTodayIsoString()}
                    value={newInspection.targetResolutionDate || getTodayIsoString()}
                    onChange={(e) => setNewInspection({ ...newInspection, targetResolutionDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Sorumlu Atanan Taşeron / Personel</label>
                <PartySelectDropdown
                  value={newInspection.assignedTo || ''}
                  onChange={(val) => setNewInspection({ ...newInspection, assignedTo: val })}
                  personnel={personnelList}
                  placeholder="Sorumlu Taşeron veya Personel Seçin / Ara..."
                  inputBg={inputBg}
                  textTitle={textTitle}
                  textSub={textSub}
                  isDarkMode={isDarkMode}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Uygunsuzluk Detay Açıklaması</label>
                <textarea
                  rows={2}
                  required
                  placeholder="İhlal detayları ve alınması gereken aksiyonlar..."
                  value={newInspection.description}
                  onChange={(e) => setNewInspection({ ...newInspection, description: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddInspectionModal(false)} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md">
                  {editingInspection ? 'Güncellemeyi Kaydet' : 'DÖF Kaydını Oluştur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 3: KKD ZİMMET EKLE / DÜZENLE */}
      {showAddKkdModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>
                {editingKkd ? '✏️ KKD Zimmet Kaydını Düzenle' : '🦺 Yeni KKD Zimmet Kaydı'}
              </h3>
              <button onClick={() => setShowAddKkdModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleKkdSubmit} className="p-6 space-y-4 text-xs font-semibold max-h-[80vh] overflow-y-auto">
              {!editingKkd && (
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Zimmetlenecek Personeli Seçin</label>
                  <select
                    required
                    value={selectedPersonnelIdForKkd}
                    onChange={(e) => setSelectedPersonnelIdForKkd(e.target.value)}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  >
                    <option value="">👷 Kayıtlı Personel Seçiniz...</option>
                    {personnelList.map((p) => (
                      <option key={p.id} value={p.id}>
                        👤 {p.fullName} ({p.trade} - {p.projectName})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {editingKkd && (
                <div className={`p-3 rounded-2xl border ${isDarkMode ? 'border-amber-500/30 bg-amber-500/10' : 'border-amber-300 bg-amber-50'}`}>
                  <div className={`font-extrabold ${textTitle}`}>{editingKkd.personnelName}</div>
                  <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">{editingKkd.trade} • {editingKkd.projectName}</div>
                </div>
              )}

              <div>
                <label className={`block mb-2 font-bold ${textSub}`}>Zimmet Edilen KKD Ekipmanları Seçimi</label>
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'}`}>
                  {AVAILABLE_KKD_ITEMS.map((item) => {
                    const isChecked = selectedEquipmentsCheck.includes(item);
                    return (
                      <label
                        key={item}
                        onClick={() => toggleEquipmentCheck(item)}
                        className={`flex items-center gap-2 p-2 rounded-xl border cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-600 dark:text-amber-400 font-extrabold'
                            : isDarkMode
                            ? 'bg-slate-900/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded flex items-center justify-center border ${isChecked ? 'bg-amber-500 border-amber-500 text-white' : 'border-slate-400 dark:border-slate-600'}`}>
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-[11px] select-none">{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Teslim Tarihi</label>
                  <input
                    type="date"
                    required
                    max={getOneWeekFutureIsoString()}
                    value={kkdIssueDate}
                    onChange={(e) => setKkdIssueDate(e.target.value)}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>İSG Eğitim Durumu</label>
                  <input
                    type="text"
                    value={kkdTrainingStatus}
                    onChange={(e) => setKkdTrainingStatus(e.target.value)}
                    className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddKkdModal(false)} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md">
                  {editingKkd ? 'Zimmeti Güncelle' : 'Zimmeti Kaydet'}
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
