'use client';

import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Printer,
  Filter,
  X,
  Package,
  Building2,
  Calendar,
  Clock,
  Edit,
  Trash2,
  RotateCcw,
  Check,
  Ban,
  Eye,
  ShieldCheck,
  UserCheck,
  Plus,
  Truck,
  Layers,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  TrendingDown,
  Scale,
  Tag,
  History,
  ClipboardCheck,
  BarChart3,
  AlertCircle,
  FileText,
  ShoppingCart,
  DollarSign,
  Send,
  FileSearch,
} from 'lucide-react';
import { formatDateTimeTR, exportToCSV } from '../../utils/exportUtils';
import { CustomRole, hasPermission } from '../../types/rbac';

export interface MaterialCatalogItem {
  id: string;
  itemCode: string; // e.g. KALEM-001
  title: string; // e.g. C35/40 Hazır Beton
  category: string; // e.g. Hazır Beton
  unit: string; // m³, Ton, m², ad
  estimatedUnitPrice: number;
  minStockThreshold: number; // Minimum kritik stok seviyesi
  description?: string;
  isActive: boolean;
  createdBy: string; // e.g. Ahmet Yılmaz (Satınalma Müdürü)
  createdDate: string;
}

export interface MaterialInventoryItem {
  id: string;
  projectId: string;
  projectName: string;
  catalogItemId?: string;
  materialTitle: string; // e.g. C35/40 Hazır Beton
  category: string; // e.g. Hazır Beton
  unit: string; // e.g. m³
  currentStock: number; // Mevcut Fiziki Stok
  minStockLevel: number; // Kritik Stok Eşiği
  poOrderedQuantity: number; // PO Sipariş Edilen
  receivedQuantity: number; // İrsaliye Teslim Alınan
  invoicedQuantity: number; // Faturası Kesilen
  lastUpdated: string;
}

export interface StockAuditLog {
  id: string;
  projectId: string;
  projectName: string;
  catalogItemId?: string;
  materialTitle: string;
  unit: string;
  previousStock: number;
  countedStock: number;
  discrepancy: number;
  auditPeriod: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  auditDate: string;
  auditorName: string;
  notes?: string;
}

interface MaterialsModuleProps {
  requests?: any[];
  filteredMaterialRequests?: any[];
  suppliers?: string[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  materialSearchQuery?: string;
  setMaterialSearchQuery?: (q: string) => void;
  materialStatusFilter?: string;
  setMaterialStatusFilter?: (f: any) => void;
  handleApproveMaterialRequest?: (id: string) => void;
  handleRejectMaterialRequest?: (id: string) => void;
  handleCreateRfqFromRequisition?: (req: any) => void;
  handleCreatePoFromRequisition?: (req: any, poData: any) => void;
  setShowAddMaterialModal?: (show: boolean) => void;
  onOpenAddModal?: () => void;
  setEditingMaterialRequest?: (req: any) => void;
  setShowEditMaterialModal?: (show: boolean) => void;
  handleSoftDeleteMaterial?: (req: any) => void;
  handleRestoreMaterial?: (req: any) => void;
  selectedMaterialRequestId?: string | null;
  onClearSelectedMaterialRequestId?: () => void;
  currentUserRole?: string;
  customRoles?: CustomRole[];
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
}

export const MaterialsModule: React.FC<MaterialsModuleProps> = ({
  requests = [],
  filteredMaterialRequests = [],
  suppliers = [
    'Oyak Beton A.Ş.',
    'Kardemir A.Ş.',
    'Çimsa Çimento A.Ş.',
    'Akçansa Çimento A.Ş.',
    'Körfez Kereste & Yapı Sanayi',
    'İzocam Yalıtım A.Ş.',
    'Fırat Plastik & Tesisat A.Ş.',
    'Prysmian Kablo A.Ş.',
  ],
  selectedProjectId = 'ALL',
  activeSelectedProjectName,
  materialSearchQuery = '',
  setMaterialSearchQuery = () => {},
  materialStatusFilter = 'ACTIVE',
  setMaterialStatusFilter = () => {},
  handleApproveMaterialRequest = () => {},
  handleRejectMaterialRequest = () => {},
  handleCreateRfqFromRequisition = () => {},
  handleCreatePoFromRequisition = () => {},
  setShowAddMaterialModal,
  onOpenAddModal,
  setEditingMaterialRequest = () => {},
  setShowEditMaterialModal = () => {},
  handleSoftDeleteMaterial = () => {},
  handleRestoreMaterial = () => {},
  selectedMaterialRequestId = null,
  onClearSelectedMaterialRequestId = () => {},
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  badgeCoral = '',
  badgeGreen = '',
  badgeRose = '',
}) => {
  const [internalStatusFilter, setInternalStatusFilter] = React.useState('ACTIVE');
  const [internalSearchQuery, setInternalSearchQuery] = React.useState('');

  const activeStatusFilter = materialStatusFilter || internalStatusFilter;
  const activeSearchQuery = materialSearchQuery || internalSearchQuery;

  const handleStatusChange = (val: string) => {
    setInternalStatusFilter(val);
    if (setMaterialStatusFilter) setMaterialStatusFilter(val);
  };

  const handleSearchChange = (val: string) => {
    setInternalSearchQuery(val);
    if (setMaterialSearchQuery) setMaterialSearchQuery(val);
  };

  const displayMaterialRequests = React.useMemo(() => {
    return filteredMaterialRequests.filter((r) => {
      // 1. Search Query Filter
      if (activeSearchQuery && activeSearchQuery.trim() !== '') {
        const q = activeSearchQuery.toLowerCase();
        const reqMatch = (r.reqNo || '').toLowerCase().includes(q);
        const itemMatch = (r.itemName || '').toLowerCase().includes(q);
        const reqByMatch = (r.requestedBy || '').toLowerCase().includes(q);
        if (!reqMatch && !itemMatch && !reqByMatch) return false;
      }

      // 2. Status Filter
      if (activeStatusFilter === 'ACTIVE') return !r.isCancelled && r.status !== 'APPROVED' && r.status !== 'REJECTED';
      if (activeStatusFilter === 'PENDING') return (r.status === 'PENDING' || !r.status) && !r.isCancelled;
      if (activeStatusFilter === 'APPROVED') return r.status === 'APPROVED' && !r.isCancelled;
      if (activeStatusFilter === 'REJECTED') return r.status === 'REJECTED' || r.isCancelled;
      return true; // 'ALL'
    });
  }, [filteredMaterialRequests, activeStatusFilter, activeSearchQuery]);

  // Detail Modal for Requisition
  const [selectedDetailRequest, setSelectedDetailRequest] = useState<any | null>(null);

  // Procurement Process Choice Modal (İhale veya PO Siparişi Seçim Modalı)
  const [procurementChoiceReq, setProcurementChoiceReq] = useState<any | null>(null);
  const [procurementChoiceMode, setProcurementChoiceMode] = useState<'SELECT' | 'DIRECT_PO'>('SELECT');

  // Direct PO Form State
  const [directPoFormData, setDirectPoFormData] = useState({
    supplierName: 'Oyak Beton A.Ş.',
    unitPrice: 2400,
    targetDeliveryDate: '2026-09-15',
    notes: 'Onaylı şantiye malzeme talebine istinaden kesilen doğrudan satınalma siparişidir.',
  });
  const [isCustomSupplier, setIsCustomSupplier] = useState(false);
  const [customSupplierInput, setCustomSupplierInput] = useState('');

  const handleExportCSV = () => {
    const headers = ['Talep No', 'Malzeme Adı', 'Şantiye / Proje', 'Miktar', 'Birim', 'Talep Eden', 'Aciliyet', 'Durum', 'Tarih'];
    const rows = displayMaterialRequests.map((r) => [
      r.reqNo,
      r.itemName,
      r.projectName,
      r.quantity,
      r.unit,
      r.requestedBy,
      r.urgency,
      r.status,
      r.createdDate || r.requestDate || '',
    ]);
    exportToCSV(`Santiye_Malzeme_Talepleri_${selectedProjectId}`, headers, rows);
  };

  const handleDirectPoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!procurementChoiceReq) return;

    if (handleCreatePoFromRequisition) {
      handleCreatePoFromRequisition(procurementChoiceReq, directPoFormData);
    }
    setProcurementChoiceReq(null);
    setProcurementChoiceMode('SELECT');
  };

  const handleCreateRfqClick = () => {
    if (!procurementChoiceReq) return;

    if (handleCreateRfqFromRequisition) {
      handleCreateRfqFromRequisition(procurementChoiceReq);
    }
    setProcurementChoiceReq(null);
    setProcurementChoiceMode('SELECT');
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <Package className="w-5 h-5 text-[#f06e5b]" />
            <span>Şantiye Malzeme Talepleri Yönetimi</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            {selectedProjectId === 'ALL'
              ? 'Tüm şantiyelerden girilen şantiye rekişisyonları, onay süreçleri ve satınalma siparişi / ihale aktarımları.'
              : `${activeSelectedProjectName || 'Seçili Şantiye'} şantiyesine ait onaylı ve bekleyen malzeme talepleri.`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(Boolean(setShowAddMaterialModal) || Boolean(onOpenAddModal)) && hasPermission(currentUserRole || '', 'materials:create', customRoles) && (
            <button
              onClick={() => {
                if (setShowAddMaterialModal) setShowAddMaterialModal(true);
                if (onOpenAddModal) onOpenAddModal();
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Malzeme Talebi Oluştur</span>
            </button>
          )}

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Excel İndir</span>
          </button>
        </div>
      </div>

      {/* FILTER TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-96">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Talep no, malzeme adı veya talep eden ile ara..."
            value={activeSearchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
          />
          {activeSearchQuery && (
            <button onClick={() => handleSearchChange('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* STATUS FILTER BUTTONS */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
          <button
            onClick={() => handleStatusChange('ACTIVE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeStatusFilter === 'ACTIVE'
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🟢 Aktif ({displayMaterialRequests.length})
          </button>
          <button
            onClick={() => handleStatusChange('PENDING')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeStatusFilter === 'PENDING'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ⏳ Onay Bekleyen
          </button>
          <button
            onClick={() => handleStatusChange('APPROVED')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeStatusFilter === 'APPROVED'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ✓ Onaylanan
          </button>
          <button
            onClick={() => handleStatusChange('REJECTED')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeStatusFilter === 'REJECTED'
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🔴 İptal Edilenler
          </button>
          <button
            onClick={() => handleStatusChange('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeStatusFilter === 'ALL'
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🌐 Tümü
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
              <th className="py-4 px-4">Talep No</th>
              <th className="py-4 px-4">Malzeme Adı</th>
              <th className="py-4 px-4">Şantiye</th>
              <th className="py-4 px-4 text-center">Miktar & Birim</th>
              <th className="py-4 px-4">Talep Eden Personel</th>
              <th className="py-4 px-4 text-center">Aciliyet</th>
              <th className="py-4 px-4 text-center">Durum</th>
              <th className="py-4 px-4 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
            {displayMaterialRequests.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                  Aramanıza uygun şantiye malzeme talebi bulunamadı.
                </td>
              </tr>
            ) : (
              displayMaterialRequests.map((r) => (
                <tr key={r.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                  <td className="py-4 px-4 font-mono font-bold text-rose-400">{r.reqNo}</td>
                  <td className={`py-4 px-4 font-bold ${textTitle}`}>
                    <div className="flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#f06e5b]" />
                      <span>{r.itemName}</span>
                    </div>
                  </td>
                  <td className={`py-4 px-4 font-semibold ${textSub}`}>{r.projectName}</td>
                  <td className="py-4 px-4 text-center font-mono font-extrabold text-sky-400">
                    {r.quantity} {r.unit}
                  </td>
                  <td className={`py-4 px-4 font-medium ${textSub}`}>{r.requestedBy}</td>
                  <td className="py-4 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${r.urgency === 'Yüksek' || r.urgency === 'KRİTİK' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-slate-800 text-slate-400'}`}>
                      {r.urgency}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center whitespace-nowrap">
                    {r.status === 'APPROVED' ? (
                      <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2.5 py-1 rounded-full font-extrabold border border-emerald-500/30 inline-flex items-center gap-1">
                        ✓ Onaylandı
                      </span>
                    ) : r.status === 'PO_CREATED' ? (
                      <span className="bg-indigo-500/10 text-indigo-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-indigo-500/30 inline-flex items-center gap-1">
                        📑 Siparişe Dönüştü (PO)
                      </span>
                    ) : r.status === 'RFQ_CREATED' ? (
                      <span className="bg-sky-500/10 text-sky-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-sky-500/30 inline-flex items-center gap-1">
                        🏛️ İhaleye Dönüştü (RFQ)
                      </span>
                    ) : r.status === 'REJECTED' ? (
                      <span className={badgeRose || 'bg-rose-500/10 text-rose-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-rose-500/30'}>✕ Reddedildi</span>
                    ) : (
                      <span className="bg-amber-500/10 text-amber-500 text-xs px-2.5 py-0.5 rounded-full font-bold border border-amber-500/30 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Onay Bekliyor
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    {/* ALL 5 BUTTONS */}
                    <div className="flex items-center justify-end gap-1.5">
                      {/* BUTTON 1: DETAY GÖR (GÖZ İŞARETİ) */}
                      <button
                        onClick={() => setSelectedDetailRequest(r)}
                        className="p-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-colors"
                        title="Talep Detayını Gör"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* BUTTON 2: ONAYLA */}
                      {r.status === 'PENDING' && handleApproveMaterialRequest && hasPermission(currentUserRole, 'materials:approve', customRoles) && (
                        <button
                          onClick={() => handleApproveMaterialRequest(r.id)}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-1 transition-all"
                          title="Talebi Onayla"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Onayla</span>
                        </button>
                      )}

                      {/* BUTTON 3: REDDET */}
                      {r.status === 'PENDING' && handleRejectMaterialRequest && hasPermission(currentUserRole, 'materials:approve', customRoles) && (
                        <button
                          onClick={() => handleRejectMaterialRequest(r.id)}
                          className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-1 transition-all"
                          title="Talebi Reddet"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reddet</span>
                        </button>
                      )}

                      {/* BUTTON 4: DÜZENLE (Onaylanan talepler güncellenemez) */}
                      {setEditingMaterialRequest && setShowEditMaterialModal && r.status !== 'APPROVED' && r.status !== 'PO_CREATED' && r.status !== 'RFQ_CREATED' && (
                        <button
                          onClick={() => {
                            setEditingMaterialRequest(r);
                            setShowEditMaterialModal(true);
                          }}
                          className="p-1.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                          title="Talebi Güncelle"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}

                      {/* BUTTON 5: İPTAL ET / SİL (Onaylanan talepler sadece materials:cancel_approved yetkisiyle iptal edilebilir) */}
                      {handleSoftDeleteMaterial && (r.status !== 'APPROVED' && r.status !== 'PO_CREATED' && r.status !== 'RFQ_CREATED' ? true : hasPermission(currentUserRole, 'materials:cancel_approved', customRoles)) && (
                        <button
                          onClick={() => handleSoftDeleteMaterial(r)}
                          className="p-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors"
                          title="Talebi İptal Et / Sil"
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

      {/* POPUP MODAL 1: MALZEME TALEBİ DETAY İNCELEME MODALI */}
      {selectedDetailRequest && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-[#f06e5b]">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>
                    {selectedDetailRequest.reqNo} — Malzeme Talebi Detayı
                  </h3>
                  <p className={`text-xs ${textSub}`}>{selectedDetailRequest.projectName}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedDetailRequest(null);
                  if (onClearSelectedMaterialRequestId) onClearSelectedMaterialRequestId();
                }}
                className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-400' : 'hover:bg-slate-100 border-slate-200 text-slate-500'}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-semibold">
              <div className={`p-4 rounded-2xl border space-y-2 ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Malzeme Tanımı:</span>
                  <span className={`font-extrabold text-sm ${textTitle}`}>{selectedDetailRequest.itemName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Talep Edilen Miktar:</span>
                  <span className="text-sky-500 font-mono font-extrabold text-sm">
                    {selectedDetailRequest.quantity} {selectedDetailRequest.unit}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Talep Eden Personel:</span>
                  <span className={`font-bold ${textTitle}`}>{selectedDetailRequest.requestedBy}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Aciliyet Seviyesi:</span>
                  <span className="text-rose-500 font-bold">{selectedDetailRequest.urgency}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Onay Durumu:</span>
                  <span>
                    {selectedDetailRequest.status === 'APPROVED' ? (
                      <span className={badgeGreen}>✓ Onaylandı</span>
                    ) : selectedDetailRequest.status === 'PO_CREATED' ? (
                      <span className="bg-indigo-500/10 text-indigo-500 text-xs px-2.5 py-0.5 rounded-full font-bold border border-indigo-500/30">
                        📑 Siparişe Dönüştü (PO)
                      </span>
                    ) : selectedDetailRequest.status === 'RFQ_CREATED' ? (
                      <span className="bg-sky-500/10 text-sky-500 text-xs px-2.5 py-0.5 rounded-full font-bold border border-sky-500/30">
                        🏛️ İhaleye Dönüştü (RFQ)
                      </span>
                    ) : selectedDetailRequest.status === 'REJECTED' ? (
                      <span className={badgeRose}>✕ Reddedildi</span>
                    ) : (
                      <span className="text-amber-500 font-bold">⏳ Onay Bekliyor</span>
                    )}
                  </span>
                </div>
              </div>

              {selectedDetailRequest.notes && (
                <div>
                  <label className={`block text-xs font-bold mb-1 ${textSub}`}>📝 Talep Saha Açıklaması / Gerekçesi:</label>
                  <div className={`p-3 rounded-2xl border leading-relaxed font-medium ${isDarkMode ? 'bg-slate-900/90 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                    {selectedDetailRequest.notes}
                  </div>
                </div>
              )}

              <div className={`pt-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                {selectedDetailRequest.status === 'PENDING' && handleApproveMaterialRequest && hasPermission(currentUserRole, 'materials:approve', customRoles) && (
                  <button
                    onClick={() => {
                      handleApproveMaterialRequest(selectedDetailRequest.id);
                      setSelectedDetailRequest(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold transition-colors"
                  >
                    ✓ Talebi Onayla
                  </button>
                )}


                <button
                  type="button"
                  onClick={() => {
                    setSelectedDetailRequest(null);
                    if (onClearSelectedMaterialRequestId) onClearSelectedMaterialRequestId();
                  }}
                  className={`px-4 py-2 rounded-xl font-bold transition-colors ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: SATİNALMA İŞLEM YÖNTEMİ SEÇİM MODALI (İHALE VEYA DOĞRUDAN PO) */}
      {procurementChoiceReq && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-xl overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>🚀 Onaylı Talebi Satınalma Sürecine Aktar</h3>
                  <p className={`text-xs ${textSub}`}>{procurementChoiceReq.reqNo} — {procurementChoiceReq.itemName}</p>
                </div>
              </div>

              <button onClick={() => setProcurementChoiceReq(null)} className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-400' : 'hover:bg-slate-100 border-slate-200 text-slate-500'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {procurementChoiceMode === 'SELECT' ? (
              <div className="p-6 space-y-6">
                {/* SUMMARY OF APPROVED REQUISITION */}
                <div className={`p-4 rounded-2xl border space-y-2 text-xs ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex justify-between items-center">
                    <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Malzeme Tanımı:</span>
                    <span className={`font-extrabold ${textTitle}`}>{procurementChoiceReq.itemName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Miktar & Birim:</span>
                    <span className="font-mono font-extrabold text-sky-500">
                      {procurementChoiceReq.quantity} {procurementChoiceReq.unit}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Şantiye Projesi:</span>
                    <span className={`font-bold ${textTitle}`}>{procurementChoiceReq.projectName}</span>
                  </div>
                </div>

                <div className={`text-xs font-bold ${textSub}`}>
                  Satınalma Personeli olarak bu onaylı talep için hangi işlemden yürümek istiyorsunuz?
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* OPTION A: İHALE / TEKLİF TOPLAMA SÜRECİ */}
                  <button
                    type="button"
                    onClick={handleCreateRfqClick}
                    className={`p-5 rounded-2xl border text-left space-y-2.5 transition-all group ${
                      isDarkMode
                        ? 'border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20'
                        : 'border-sky-300 bg-sky-50/80 hover:bg-sky-100'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-500 group-hover:scale-110 transition-transform">
                      <FileSearch className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-black text-sm text-sky-600 dark:text-sky-300">🏛️ İhale / Teklif Topla</div>
                      <div className={`text-[11px] font-medium leading-relaxed mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        Farklı tedarikçilerden fiyat teklifleri almak için yeni bir **İhale / RFQ** süreci başlatır.
                      </div>
                    </div>
                  </button>

                  {/* OPTION B: DOĞRUDAN SATINALMA SİPARİŞİ (PO) */}
                  <button
                    type="button"
                    onClick={() => setProcurementChoiceMode('DIRECT_PO')}
                    className={`p-5 rounded-2xl border text-left space-y-2.5 transition-all group ${
                      isDarkMode
                        ? 'border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20'
                        : 'border-indigo-300 bg-indigo-50/80 hover:bg-indigo-100'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-500 group-hover:scale-110 transition-transform">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-black text-sm text-indigo-600 dark:text-indigo-300">📑 Doğrudan PO / Sipariş Kes</div>
                      <div className={`text-[11px] font-medium leading-relaxed mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        Tedarikçi ve birim fiyat seçerek doğrudan resmi **Satınalma Siparişi (PO)** oluşturur.
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            ) : (
              /* DIRECT PO FORM */
              <form onSubmit={handleDirectPoSubmit} className="p-6 space-y-4 text-xs font-semibold">
                <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-500 font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{procurementChoiceReq.itemName} için Doğrudan Satınalma Siparişi (PO) Oluşturuluyor</span>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>
                    Tedarikçi / İmalatçı Firma (Sistem Ayarlarından)
                  </label>
                  <select
                    value={isCustomSupplier ? 'CUSTOM' : directPoFormData.supplierName}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'CUSTOM') {
                        setIsCustomSupplier(true);
                        setDirectPoFormData({ ...directPoFormData, supplierName: customSupplierInput || 'Yeni Tedarikçi Firma' });
                      } else {
                        setIsCustomSupplier(false);
                        setDirectPoFormData({ ...directPoFormData, supplierName: val });
                      }
                    }}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {suppliers.map((s) => (
                      <option key={s} value={s}>
                        🏢 {s}
                      </option>
                    ))}
                    <option value="CUSTOM">✍️ Yeni / Kataloğ Dışı Tedarikçi Firma Gir</option>
                  </select>
                </div>

                {isCustomSupplier && (
                  <div>
                    <label className={`block mb-1 font-bold text-amber-500`}>✍️ Yeni Tedarikçi Firma Ünvanını Girin</label>
                    <input
                      type="text"
                      required
                      placeholder="Örn: ABC Demir Çelik A.Ş."
                      value={customSupplierInput}
                      onChange={(e) => {
                        setCustomSupplierInput(e.target.value);
                        setDirectPoFormData({ ...directPoFormData, supplierName: e.target.value });
                      }}
                      className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Sipariş Edilecek Miktar</label>
                    <input
                      type="text"
                      disabled
                      value={`${procurementChoiceReq.quantity} ${procurementChoiceReq.unit}`}
                      className={`w-full rounded-xl px-3 py-2 border font-mono font-extrabold text-sky-500 opacity-70 ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Anlaşılan Birim Fiyat (TL)</label>
                    <input
                      type="number"
                      required
                      value={directPoFormData.unitPrice}
                      onChange={(e) => setDirectPoFormData({ ...directPoFormData, unitPrice: parseFloat(e.target.value) || 0 })}
                      className={`w-full rounded-xl px-3 py-2 border font-mono font-extrabold text-emerald-500 text-sm ${inputBg}`}
                    />
                  </div>
                </div>

                <div className={`p-3 rounded-xl border flex justify-between items-center ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Toplam Sipariş Tutarı:</span>
                  <span className="font-mono font-black text-emerald-500 text-base">
                    ₺{(procurementChoiceReq.quantity * directPoFormData.unitPrice).toLocaleString('tr-TR')} + KDV
                  </span>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Hedef Şantiye Teslim Tarihi</label>
                  <input
                    type="date"
                    required
                    value={directPoFormData.targetDeliveryDate}
                    onChange={(e) => setDirectPoFormData({ ...directPoFormData, targetDeliveryDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sipariş Notları & Şartlar</label>
                  <textarea
                    rows={2}
                    value={directPoFormData.notes}
                    onChange={(e) => setDirectPoFormData({ ...directPoFormData, notes: e.target.value })}
                    className={`w-full rounded-xl p-3 border text-xs font-semibold ${inputBg}`}
                  />
                </div>

                <div className={`pt-4 border-t flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setProcurementChoiceMode('SELECT')}
                    className={`px-3.5 py-2 rounded-xl border font-bold transition-colors ${
                      isDarkMode ? 'border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    ← Geri Dön
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 text-white font-extrabold shadow-md flex items-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                    <span>📑 Satınalma Siparişini (PO) Kes</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
