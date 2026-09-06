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
  Plus,
  Layers,
  AlertTriangle,
  Tag,
  History,
  ClipboardCheck,
  BarChart3,
  User,
  FileText,
} from 'lucide-react';
import { formatDateTimeTR } from '../../utils/exportUtils';
import { getTodayIsoString } from '../../utils/dateUtils';
import { CustomRole, hasPermission } from '../../types/rbac';
import { MaterialCatalogItem, MaterialInventoryItem, StockAuditLog } from './MaterialsModule';

interface InventoryModuleProps {
  currentUser?: any;
  inventoryItems?: MaterialInventoryItem[];
  masterCatalog?: MaterialCatalogItem[];
  stockAuditLogs?: StockAuditLog[];
  categories?: string[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  materialSearchQuery?: string;
  setMaterialSearchQuery?: (q: string) => void;
  handleUpdateStockLevel?: (itemId: string, newStock: number) => void;
  handleAddCatalogItem?: (item: MaterialCatalogItem) => void;
  handleUpdateCatalogItem?: (id: string, updated: Partial<MaterialCatalogItem>) => void;
  handleAddStockAudit?: (audit: StockAuditLog) => void;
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

const DEFAULT_INITIAL_MASTER_CATALOG: MaterialCatalogItem[] = [];

const DEFAULT_INITIAL_INVENTORY: MaterialInventoryItem[] = [];
const DEFAULT_INITIAL_AUDIT_LOGS: StockAuditLog[] = [];

export const InventoryModule: React.FC<InventoryModuleProps> = ({
  currentUser,
  inventoryItems = [],
  masterCatalog = [],
  stockAuditLogs = [],
  categories = [
    'Hazır Beton',
    'Nervürlü İnşaat Demiri',
    'Kalıp Kerestesi & Plywood',
    'Yalıtım & Su Membranı',
    'Tesisat Boruları',
    'Elektrik Kablo & Şalt Malzemeleri',
    'Çimento & Yapı Kimyasalları',
    'Tuğla & Bims Blok',
  ],
  selectedProjectId = 'ALL',
  activeSelectedProjectName,
  materialSearchQuery = '',
  setMaterialSearchQuery = () => {},
  handleUpdateStockLevel = () => {},
  handleAddCatalogItem = () => {},
  handleUpdateCatalogItem = () => {},
  handleAddStockAudit = () => {},
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  isDarkMode = false,
  cardBg = 'bg-white border-slate-200',
  textTitle = 'text-slate-900',
  textSub = 'text-slate-600',
  inputBg = 'bg-slate-50 border-slate-300',
  badgeCoral = '',
  badgeGreen = '',
  badgeRose = '',
}) => {
  const [localMasterCatalog, setLocalMasterCatalog] = useState<MaterialCatalogItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_tenant_master_catalog');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) {}
      }
    }
    return masterCatalog && masterCatalog.length > 0 ? masterCatalog : [];
  });

  const [localInventoryItems, setLocalInventoryItems] = useState<MaterialInventoryItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_tenant_inventory_items');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) {}
      }
    }
    return inventoryItems && inventoryItems.length > 0 ? inventoryItems : [];
  });

  const [localStockAuditLogs, setLocalStockAuditLogs] = useState<StockAuditLog[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_tenant_stock_audit_logs');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) {}
      }
    }
    return stockAuditLogs && stockAuditLogs.length > 0 ? stockAuditLogs : [];
  });

  React.useEffect(() => {
    if (typeof window !== 'undefined' && localMasterCatalog.length > 0) {
      localStorage.setItem('erp_tenant_master_catalog', JSON.stringify(localMasterCatalog));
    }
  }, [localMasterCatalog]);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && localInventoryItems.length > 0) {
      localStorage.setItem('erp_tenant_inventory_items', JSON.stringify(localInventoryItems));
    }
  }, [localInventoryItems]);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && localStockAuditLogs.length > 0) {
      localStorage.setItem('erp_tenant_stock_audit_logs', JSON.stringify(localStockAuditLogs));
    }
  }, [localStockAuditLogs]);

  const activeMasterCatalog = localMasterCatalog;
  const activeInventory = localInventoryItems;
  const activeStockAuditLogs = localStockAuditLogs;

  // Filtered Audit Logs List
  const filteredAuditLogs = activeStockAuditLogs.filter((log: any) => selectedProjectId === 'ALL' || log.projectId === selectedProjectId);

  // Active Tab Sub Navigation inside Inventory Module (Stok Listesi / Kalem Kataloğu / Stok Geçmişi Logları)
  // Sub-Tab Switcher State: 'INVENTORY' | 'CATALOG' | 'CONSUMPTION_LEDGER'
  const [subTab, setSubTab] = useState<'INVENTORY' | 'CATALOG' | 'CONSUMPTION_LEDGER'>('INVENTORY');

  // Stock Edit Modal State
  const [editingStockItem, setEditingStockItem] = useState<MaterialInventoryItem | null>(null);
  const [newStockVal, setNewStockVal] = useState<number>(0);

  // Detail Modal for Stock Audit Log
  const [selectedAuditLogDetail, setSelectedAuditLogDetail] = useState<StockAuditLog | null>(null);

  // Master Catalog Detail & Edit Modal State (2. Ekran Görüntüsü İstekleri)
  const [selectedCatalogDetail, setSelectedCatalogDetail] = useState<MaterialCatalogItem | null>(null);
  const [editingCatalogItem, setEditingCatalogItem] = useState<MaterialCatalogItem | null>(null);

  // New Catalog Item Modal State
  const [showAddCatalogModal, setShowAddCatalogModal] = useState(false);
  const [newCatalogData, setNewCatalogData] = useState<Partial<MaterialCatalogItem>>({
    itemCode: `KALEM-00${activeMasterCatalog.length + 1}`,
    title: '',
    category: 'Hazır Beton',
    unit: 'm³',
    estimatedUnitPrice: 0,
    minStockThreshold: 50,
    description: '',
    isActive: true,
  });

  // Stock Audit Modal State (Şantiye Şefi Günlük/Haftalık Sayım Girişi)
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditFormData, setAuditFormData] = useState({
    selectedInventoryId: '',
    countedStock: '' as any,
    auditPeriod: 'DAILY' as 'DAILY' | 'WEEKLY' | 'MONTHLY',
    auditDate: typeof window !== 'undefined' ? getTodayIsoString() : '2026-09-06',
    auditorName: currentUser?.fullName ? `${currentUser.fullName} (Şantiye Şefi)` : 'Hakan Emre Çavuş (Şantiye Şefi)',
    notes: '',
  });

  // Date Range Filter State
  const [dateRange, setDateRange] = useState({
    startDate: '2026-08-01',
    endDate: typeof window !== 'undefined' ? getTodayIsoString() : '2026-09-06',
  });

  // Filtered Inventory List
  const filteredInventory = activeInventory.filter((item) => {
    const matchProject = selectedProjectId === 'ALL' || item.projectId === selectedProjectId;
    const q = materialSearchQuery.toLowerCase().trim();
    const matchQuery =
      !q || item.materialTitle.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || item.projectName.toLowerCase().includes(q);

    return matchProject && matchQuery;
  });

  // Filtered Catalog List
  const activeCatalog = activeMasterCatalog;
  const filteredCatalog = activeCatalog.filter((c) => {
    const q = materialSearchQuery.toLowerCase().trim();
    return !q || c.title.toLowerCase().includes(q) || c.itemCode.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
  });

  // Calculate Metrics
  const criticalStockCount = filteredInventory.filter((i) => i.currentStock <= i.minStockLevel).length;

  const handleStockUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStockItem) return;
    const val = Number(newStockVal) || 0;
    setLocalInventoryItems((prev) =>
      prev.map((item) => (item.id === editingStockItem.id ? { ...item, currentStock: val, lastUpdated: '2026-09-04' } : item))
    );
    if (handleUpdateStockLevel) {
      handleUpdateStockLevel(editingStockItem.id, val);
    }
    setEditingStockItem(null);
  };

  const handleCatalogFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatalogData.title || !newCatalogData.itemCode) return;

    const item: MaterialCatalogItem = {
      id: `cat-${Date.now()}`,
      itemCode: newCatalogData.itemCode || `KALEM-00${activeCatalog.length + 1}`,
      title: newCatalogData.title,
      category: newCatalogData.category || 'Hazır Beton',
      unit: newCatalogData.unit || 'm³',
      estimatedUnitPrice: Number(newCatalogData.estimatedUnitPrice) || 0,
      minStockThreshold: Number(newCatalogData.minStockThreshold) || 50,
      description: newCatalogData.description || '',
      isActive: true,
      createdBy: 'Satınalma Personeli',
      createdDate: '2026-09-04',
    };

    setLocalMasterCatalog((prev) => [item, ...prev]);
    if (handleAddCatalogItem) {
      handleAddCatalogItem(item);
    }
    setShowAddCatalogModal(false);
    setNewCatalogData({
      itemCode: `KALEM-00${activeCatalog.length + 2}`,
      title: '',
      category: 'Hazır Beton',
      unit: 'm³',
      estimatedUnitPrice: 2500,
      minStockThreshold: 50,
      description: '',
      isActive: true,
    });
  };

  const handleEditCatalogFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCatalogItem) return;
    setLocalMasterCatalog((prev) =>
      prev.map((item) => (item.id === editingCatalogItem.id ? { ...item, ...editingCatalogItem } : item))
    );
    if (handleUpdateCatalogItem) {
      handleUpdateCatalogItem(editingCatalogItem.id, editingCatalogItem);
    }
    setEditingCatalogItem(null);
  };

  const handleAuditFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const counted = Number(auditFormData.countedStock);
    const countedStockVal = isNaN(counted) ? 0 : counted;

    const selectedVal = auditFormData.selectedInventoryId;
    let targetInv: MaterialInventoryItem | undefined;
    let catalogItem: MaterialCatalogItem | undefined;

    if (selectedVal.startsWith('inv:')) {
      const invId = selectedVal.replace('inv:', '');
      targetInv = activeInventory.find((i) => i.id === invId);
    } else if (selectedVal.startsWith('cat:')) {
      const catId = selectedVal.replace('cat:', '');
      catalogItem = activeCatalog.find((c) => c.id === catId);
      targetInv = activeInventory.find((i) => i.catalogItemId === catId || i.materialTitle.toLowerCase() === catalogItem?.title.toLowerCase());
    } else {
      targetInv = activeInventory.find((i) => i.id === selectedVal || i.catalogItemId === selectedVal);
      if (!targetInv) {
        catalogItem = activeCatalog.find((c) => c.id === selectedVal);
      }
    }

    const title = targetInv ? targetInv.materialTitle : (catalogItem ? catalogItem.title : 'Stok Malzemesi');
    const unit = targetInv ? targetInv.unit : (catalogItem ? catalogItem.unit : 'Adet');
    const prevStock = targetInv ? targetInv.currentStock : 0;
    const disc = countedStockVal - prevStock;
    const projId = targetInv ? targetInv.projectId : (selectedProjectId === 'ALL' ? 'PRJ-001' : selectedProjectId);
    const projName = targetInv ? targetInv.projectName : (activeSelectedProjectName || 'Koru Konakları Projesi');

    const audit: StockAuditLog = {
      id: `audit-${Date.now()}`,
      projectId: projId,
      projectName: projName,
      catalogItemId: targetInv?.catalogItemId || catalogItem?.id,
      materialTitle: title,
      unit: unit,
      previousStock: prevStock,
      countedStock: countedStockVal,
      discrepancy: disc,
      auditPeriod: auditFormData.auditPeriod,
      auditDate: auditFormData.auditDate || getTodayIsoString(),
      auditorName: auditFormData.auditorName || (currentUser?.fullName ? `${currentUser.fullName} (Şantiye Şefi)` : 'Hakan Emre Çavuş (Şantiye Şefi)'),
      notes: auditFormData.notes || '',
    };

    if (targetInv) {
      setLocalInventoryItems((prev) =>
        prev.map((item) =>
          item.id === targetInv!.id
            ? { ...item, currentStock: countedStockVal, lastUpdated: auditFormData.auditDate || getTodayIsoString() }
            : item
        )
      );
      if (handleUpdateStockLevel) {
        handleUpdateStockLevel(targetInv.id, countedStockVal);
      }
    } else if (catalogItem) {
      const newInvItem: MaterialInventoryItem = {
        id: `inv-${Date.now()}`,
        projectId: projId,
        projectName: projName,
        catalogItemId: catalogItem.id,
        materialTitle: catalogItem.title,
        category: catalogItem.category,
        unit: catalogItem.unit,
        currentStock: countedStockVal,
        minStockLevel: catalogItem.minStockThreshold,
        poOrderedQuantity: 0,
        receivedQuantity: countedStockVal,
        invoicedQuantity: 0,
        lastUpdated: auditFormData.auditDate || getTodayIsoString(),
      };
      setLocalInventoryItems((prev) => [newInvItem, ...prev]);
    }

    setLocalStockAuditLogs((prev) => [audit, ...prev]);
    if (handleAddStockAudit) {
      handleAddStockAudit(audit);
    }

    setShowAuditModal(false);
  };

  const handleOpenAuditModal = () => {
    const defaultVal = activeInventory[0]
      ? `inv:${activeInventory[0].id}`
      : activeCatalog[0]
      ? `cat:${activeCatalog[0].id}`
      : '';
    setAuditFormData({
      selectedInventoryId: defaultVal,
      countedStock: '' as any,
      auditPeriod: 'DAILY',
      auditDate: getTodayIsoString(),
      auditorName: currentUser?.fullName ? `${currentUser.fullName} (Şantiye Şefi)` : 'Hakan Emre Çavuş (Şantiye Şefi)',
      notes: '',
    });
    setShowAuditModal(true);
  };

  const handleOpenAddCatalogModal = () => {
    setNewCatalogData({
      itemCode: `KALEM-00${localMasterCatalog.length + 1}`,
      title: '',
      category: 'Hazır Beton',
      unit: 'm³',
      estimatedUnitPrice: '' as any,
      minStockThreshold: 10,
      description: '',
      isActive: true,
    });
    setShowAddCatalogModal(true);
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <Package className="w-5 h-5 text-[#f06e5b]" />
            <span>Depo Stok & Satınalma Kalem Kataloğu Yönetimi</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            {subTab === 'CATALOG'
              ? 'Satınalma master kalem kataloğu ve şantiye fiziki stok takibi.'
              : `${activeSelectedProjectName || 'Seçili Şantiye'} şantiyesine ait fiziki stoklar.`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* BUTTON: SATINALMA KALEMİ EKLE (HER ZAMAN ULAŞILABİLİR) */}
          <button
            onClick={handleOpenAddCatalogModal}
            className="px-3.5 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
          >
            <Tag className="w-4 h-4" />
            <span>+ Yeni Malzeme Kalemi Tanımla</span>
          </button>

          {/* BUTTON: GÜNLÜK / HAFTALIK STOK SAYIMI YAP */}
          {subTab === 'INVENTORY' && (
            <button
              onClick={handleOpenAuditModal}
              className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>📋 Stok Sayımı Yap</span>
            </button>
          )}
        </div>
      </div>

      {/* SUB-TABS NAVIGATION */}
      <div className={`px-6 pt-4 border-b flex items-center gap-6 overflow-x-auto ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <button
          onClick={() => setSubTab('INVENTORY')}
          className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 whitespace-nowrap ${
            subTab === 'INVENTORY'
              ? 'border-emerald-500 text-emerald-500'
              : isDarkMode
              ? 'border-transparent text-slate-400 hover:text-slate-200'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>📦 Depo Fiziki Stok Seviyeleri</span>
          {criticalStockCount > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-rose-500/10 text-rose-500 border border-rose-500/30 font-extrabold flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> {criticalStockCount} Kritik
            </span>
          )}
        </button>

        <button
          onClick={() => setSubTab('CATALOG')}
          className={`pb-3 text-xs font-black flex items-center gap-2 transition-all border-b-2 whitespace-nowrap ${
            subTab === 'CATALOG'
              ? 'border-emerald-500 text-emerald-500'
              : isDarkMode
              ? 'border-transparent text-slate-400 hover:text-slate-200'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>🏷️ Satınalma Kalem Kataloğu (Master Items)</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-sky-500/10 text-sky-500 border border-sky-500/30 font-extrabold">
            {activeCatalog.length} Kalem
          </span>
        </button>
      </div>

      {/* FILTER TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-96">
          <Filter className={`w-4 h-4 absolute left-3.5 top-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
          <input
            type="text"
            placeholder={
              subTab === 'CATALOG'
                ? 'Kalem kodu, malzeme adı veya kategori ile ara...'
                : subTab === 'CONSUMPTION_LEDGER'
                ? 'Sayım yapan, malzeme veya not ile ara...'
                : 'Depo malzemesi, stok veya kategori ile ara...'
            }
            value={materialSearchQuery}
            onChange={(e) => setMaterialSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
          />
          {materialSearchQuery && (
            <button onClick={() => setMaterialSearchQuery('')} className={`absolute right-2.5 top-2.5 ${isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* DATE RANGE PICKER FOR CONSUMPTION LEDGER */}
        {subTab === 'CONSUMPTION_LEDGER' && (
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>📅 Tarih Aralığı:</span>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className={`rounded-xl px-2.5 py-1.5 border font-mono ${inputBg}`}
            />
            <span className="text-slate-500">—</span>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className={`rounded-xl px-2.5 py-1.5 border font-mono ${inputBg}`}
            />
          </div>
        )}
      </div>

      {/* SUB-TAB 1: DEPO STOK SEVİYELERİ TABLOSU */}
      {subTab === 'INVENTORY' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4">Malzeme Adı & Kategori</th>
                <th className="py-4 px-4">Şantiye</th>
                <th className="py-4 px-4 text-center">Fiziki Depo Stoğu</th>
                <th className="py-4 px-4 text-center">1. PO Sipariş</th>
                <th className="py-4 px-4 text-center">2. İrsaliye Teslim</th>
                <th className="py-4 px-4 text-center">3. Faturası Kesilen</th>
                <th className="py-4 px-4 text-center">Stok İlerleme Barı</th>
                <th className="py-4 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun depo stok kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const isCritical = item.currentStock <= item.minStockLevel;
                  const receivedPercent = Math.min(100, Math.round((item.receivedQuantity / (item.poOrderedQuantity || 1)) * 100));

                  return (
                    <tr key={item.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                      <td className={`py-4 px-4 font-bold ${textTitle}`}>
                        <div className="flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{item.materialTitle}</span>
                        </div>
                        <div className={`text-[10px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>🏷️ {item.category}</div>
                      </td>
                      <td className={`py-4 px-4 font-semibold ${textSub}`}>{item.projectName}</td>
                      <td className="py-4 px-4 text-center">
                        <div className={`font-mono font-black text-sm ${isCritical ? 'text-rose-500 font-black animate-pulse' : isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                          {item.currentStock} {item.unit}
                        </div>
                        {isCritical && (
                          <div className="text-[10px] text-rose-500 font-bold flex items-center justify-center gap-0.5 mt-0.5">
                            <AlertTriangle className="w-3 h-3" /> Kritik (Min: {item.minStockLevel})
                          </div>
                        )}
                      </td>
                      <td className={`py-4 px-4 text-center font-mono font-bold ${isDarkMode ? 'text-sky-400' : 'text-sky-600'}`}>
                        {item.poOrderedQuantity} {item.unit}
                      </td>
                      <td className={`py-4 px-4 text-center font-mono font-extrabold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                        📦 {item.receivedQuantity} {item.unit}
                      </td>
                      <td className={`py-4 px-4 text-center font-mono font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        🧾 {item.invoicedQuantity} {item.unit}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="w-32 mx-auto space-y-1">
                          <div className="flex justify-between text-[10px] font-mono">
                            <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Teslim:</span>
                            <span className={`font-bold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>%{receivedPercent}</span>
                          </div>
                          <div className={`w-full h-2 rounded-full overflow-hidden border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-200 border-slate-300'}`}>
                            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: `${receivedPercent}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => {
                            setEditingStockItem(item);
                            setNewStockVal(item.currentStock);
                          }}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all ${
                            isDarkMode
                              ? 'border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                              : 'border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          }`}
                          title="Fiziki Depo Stoğunu Güncelle"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Stok Düzenle</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-TAB 2: SATİNALMA KALEM KATALOĞU (MASTER CATALOG - EYE & EDIT BUTTONS RESTORED) */}
      {subTab === 'CATALOG' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4">Kalem Kodu</th>
                <th className="py-4 px-4">Malzeme Kalem Tanımı</th>
                <th className="py-4 px-4">Kategori</th>
                <th className="py-4 px-4 text-center">Ölçü Birimi</th>
                <th className="py-4 px-4 text-center">Min. Kritik Stok Eşiği</th>
                <th className="py-4 px-4 text-right">Tahmini Birim Fiyat</th>
                <th className="py-4 px-4">Oluşturan Personel</th>
                <th className="py-4 px-4 text-center">Durum</th>
                <th className="py-4 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredCatalog.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 font-semibold">
                    Satınalma personelinin oluşturduğu malzeme kalem kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredCatalog.map((cat) => (
                  <tr key={cat.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className={`py-4 px-4 font-mono font-bold ${isDarkMode ? 'text-sky-400' : 'text-sky-600'}`}>{cat.itemCode}</td>
                    <td className={`py-4 px-4 font-extrabold ${textTitle}`}>
                      <div>{cat.title}</div>
                      {cat.description && <div className={`text-[10px] font-normal ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{cat.description}</div>}
                    </td>
                    <td className={`py-4 px-4 font-semibold ${textSub}`}>{cat.category}</td>
                    <td className={`py-4 px-4 text-center font-mono font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{cat.unit}</td>
                    <td className={`py-4 px-4 text-center font-mono font-bold ${isDarkMode ? 'text-amber-400' : 'text-amber-700'}`}>
                      {cat.minStockThreshold} {cat.unit}
                    </td>
                    <td className={`py-4 px-4 text-right font-mono font-extrabold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                      ₺{cat.estimatedUnitPrice.toLocaleString('tr-TR')} / {cat.unit}
                    </td>
                    <td className={`py-4 px-4 font-medium text-[11px] ${textSub}`}>{cat.createdBy}</td>
                    <td className="py-4 px-4 text-center">
                      {cat.isActive !== false ? (
                        <span className={badgeGreen}>✓ Aktif Kalem</span>
                      ) : (
                        <span className={badgeRose}>🔴 Pasif Kalem</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {/* EYE & EDIT BUTTONS FOR MASTER CATALOG */}
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedCatalogDetail(cat)}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all ${
                            isDarkMode
                              ? 'border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20'
                              : 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100'
                          }`}
                          title="Kalem Detaylarını İncele"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detay</span>
                        </button>

                        <button
                          onClick={() => setEditingCatalogItem(cat)}
                          className="p-1.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                          title="Kalemi Düzenle"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            const newStatus = cat.isActive === false ? true : false;
                            setLocalMasterCatalog((prev) =>
                              prev.map((c) => (c.id === cat.id ? { ...c, isActive: newStatus } : c))
                            );
                            if (handleUpdateCatalogItem) {
                              handleUpdateCatalogItem(cat.id, { isActive: newStatus });
                            }
                          }}
                          className={`p-1.5 rounded-xl border transition-colors ${
                            cat.isActive !== false
                              ? 'border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                          }`}
                          title={cat.isActive !== false ? 'Kalemi Pasife Al' : 'Kalemi Aktife Al'}
                        >
                          {cat.isActive !== false ? <Ban className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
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

      {/* SUB-TAB 3: TARİH ARALIKLI STOK KULLANIM & SAYIM GEÇMİŞİ (SAHA NOTU REMOVED FROM MAIN TABLE) */}
      {subTab === 'CONSUMPTION_LEDGER' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4">Sayım Tarihi & Periyot</th>
                <th className="py-4 px-4">Malzeme Adı</th>
                <th className="py-4 px-4">Şantiye</th>
                <th className="py-4 px-4 text-center">Önceki Stok</th>
                <th className="py-4 px-4 text-center">Fiziki Sayım Sonucu</th>
                <th className="py-4 px-4 text-center">İmalat Tüketimi / Fark</th>
                <th className="py-4 px-4">Sayımı Yapan Personel</th>
                <th className="py-4 px-4 text-right">Detay İncele</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredAuditLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                    Seçili tarih aralığına uygun stok sayım kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredAuditLogs.map((log) => (
                  <tr key={log.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className="py-4 px-4 font-mono font-bold text-sky-400">
                      <div>{log.auditDate}</div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {log.auditPeriod === 'DAILY' ? '☀️ Günlük Sayım' : log.auditPeriod === 'WEEKLY' ? '📅 Haftalık Sayım' : '🗓️ Aylık Sayım'}
                      </div>
                    </td>
                    <td className={`py-4 px-4 font-extrabold ${textTitle}`}>{log.materialTitle}</td>
                    <td className={`py-4 px-4 font-semibold ${textSub}`}>{log.projectName}</td>
                    <td className="py-4 px-4 text-center font-mono font-bold text-slate-400">
                      {log.previousStock} {log.unit}
                    </td>
                    <td className="py-4 px-4 text-center font-mono font-black text-emerald-400 text-sm">
                      {log.countedStock} {log.unit}
                    </td>
                    <td className="py-4 px-4 text-center font-mono">
                      {log.discrepancy < 0 ? (
                        <span className="text-rose-400 font-bold">
                          📉 {Math.abs(log.discrepancy)} {log.unit} Kullanıldı
                        </span>
                      ) : log.discrepancy > 0 ? (
                        <span className="text-emerald-400 font-bold">
                          📈 +{log.discrepancy} {log.unit} Eklendi
                        </span>
                      ) : (
                        <span className="text-slate-400 font-semibold">0 (Fark Yok)</span>
                      )}
                    </td>
                    <td className={`py-4 px-4 font-medium text-[11px] ${textSub}`}>{log.auditorName}</td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {/* EYE BUTTON DETAILS (SAHA NOTU DETAY POPUP İÇİNDE OKUNUR) */}
                      <button
                        onClick={() => setSelectedAuditLogDetail(log)}
                        className="px-3 py-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-xs font-bold flex items-center gap-1 transition-all"
                        title="Saha Notu ve Tüm Sayım Detaylarını Gör"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detay Gör</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* POPUP MODAL 1: STOK SAYIM DETAY GÖRÜNTÜLEME MODALI */}
      {selectedAuditLogDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>📋 Fiziki Stok Sayım & Kullanım Fişi Detayı</h3>
                  <p className={`text-xs ${textSub}`}>Saha fiziki sayım sonucu ve tam not kaydı.</p>
                </div>
              </div>

              <button onClick={() => setSelectedAuditLogDetail(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-semibold">
              <div className={`p-4 rounded-2xl border space-y-2 ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Malzeme Adı:</span>
                  <span className={`font-extrabold text-sm ${textTitle}`}>{selectedAuditLogDetail.materialTitle}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Şantiye:</span>
                  <span className={`font-bold ${textSub}`}>{selectedAuditLogDetail.projectName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Sayım Tarihi & Periyodu:</span>
                  <span className="text-sky-500 font-mono font-bold">
                    {selectedAuditLogDetail.auditDate} ({selectedAuditLogDetail.auditPeriod === 'DAILY' ? '☀️ Günlük' : '📅 Haftalık'})
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Sayımı Yapan Personel:</span>
                  <span className={`font-bold ${isDarkMode ? 'text-amber-400' : 'text-amber-700'}`}>{selectedAuditLogDetail.auditorName}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                  <div className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}`}>Sayım Öncesi Stok</div>
                  <div className={`font-mono font-bold text-sm mt-0.5 ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>
                    {selectedAuditLogDetail.previousStock} {selectedAuditLogDetail.unit}
                  </div>
                </div>
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'}`}>
                  <div className={`text-[10px] font-bold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>Fiziki Sayım Sonucu</div>
                  <div className={`font-mono font-black text-base mt-0.5 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    {selectedAuditLogDetail.countedStock} {selectedAuditLogDetail.unit}
                  </div>
                </div>
                <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-rose-500/10 border-rose-500/30' : 'bg-rose-50 border-rose-200'}`}>
                  <div className={`text-[10px] font-bold ${isDarkMode ? 'text-rose-400' : 'text-rose-700'}`}>Tüketim / Fark</div>
                  <div className={`font-mono font-bold text-sm mt-0.5 ${isDarkMode ? 'text-rose-400' : 'text-rose-700'}`}>
                    {selectedAuditLogDetail.discrepancy} {selectedAuditLogDetail.unit}
                  </div>
                </div>
              </div>

              <div>
                <label className={`block text-xs font-bold mb-1 ${textSub}`}>📝 Saha Sayım Notu & Kullanım Detayı:</label>
                <div className={`p-4 rounded-2xl border leading-relaxed font-medium text-xs whitespace-pre-wrap max-h-40 overflow-y-auto ${isDarkMode ? 'bg-slate-900/90 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                  {selectedAuditLogDetail.notes || 'Saha notu bulunmamaktadır.'}
                </div>
              </div>

              <div className={`pt-4 border-t flex justify-end ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setSelectedAuditLogDetail(null)}
                  className={`px-5 py-2 rounded-xl font-bold border transition-all ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'}`}
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: MASTER KALEM DETAY İNCELEME MODALI (2. EKRAN GÖRÜNTÜSÜ GÖZ İŞARETİ İSTEĞİ) */}
      {selectedCatalogDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>
                    🏷️ {selectedCatalogDetail.itemCode} — Master Kalem Detayı
                  </h3>
                  <p className={`text-xs ${textSub}`}>{selectedCatalogDetail.title}</p>
                </div>
              </div>

              <button onClick={() => setSelectedCatalogDetail(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-semibold">
              <div className={`p-4 rounded-2xl border space-y-2.5 ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Kalem Kodu:</span>
                  <span className="font-mono font-bold text-sky-500">{selectedCatalogDetail.itemCode}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Malzeme Adı:</span>
                  <span className={`font-extrabold text-sm ${textTitle}`}>{selectedCatalogDetail.title}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Kategori:</span>
                  <span className={`font-bold ${textSub}`}>{selectedCatalogDetail.category}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Ölçü Birimi:</span>
                  <span className={`font-mono font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>{selectedCatalogDetail.unit}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Min. Kritik Stok Eşiği:</span>
                  <span className={`font-mono font-bold ${isDarkMode ? 'text-amber-400' : 'text-amber-700'}`}>
                    {selectedCatalogDetail.minStockThreshold} {selectedCatalogDetail.unit}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Tahmini Birim Fiyat:</span>
                  <span className={`font-mono font-extrabold text-sm ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    ₺{selectedCatalogDetail.estimatedUnitPrice.toLocaleString('tr-TR')} / {selectedCatalogDetail.unit}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Oluşturan Personel:</span>
                  <span className={`font-medium ${textSub}`}>{selectedCatalogDetail.createdBy}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Oluşturma Tarihi:</span>
                  <span className={`font-mono ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{selectedCatalogDetail.createdDate}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Aktiflik Durumu:</span>
                  {selectedCatalogDetail.isActive !== false ? (
                    <span className={badgeGreen}>✓ Aktif Kalem</span>
                  ) : (
                    <span className={badgeRose}>🔴 Pasif Kalem</span>
                  )}
                </div>
              </div>

              {selectedCatalogDetail.description && (
                <div>
                  <label className={`block text-xs font-bold mb-1 ${textSub}`}>📝 Kalem Açıklaması & Teknik Özellikleri:</label>
                  <div className={`p-3 rounded-2xl border leading-relaxed font-medium ${isDarkMode ? 'bg-slate-900/90 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                    {selectedCatalogDetail.description}
                  </div>
                </div>
              )}

              <div className={`pt-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => {
                    const newStatus = selectedCatalogDetail.isActive === false;
                    if (handleUpdateCatalogItem) {
                      handleUpdateCatalogItem(selectedCatalogDetail.id, { isActive: newStatus });
                    }
                    setSelectedCatalogDetail({ ...selectedCatalogDetail, isActive: newStatus });
                  }}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1 text-xs transition-all ${
                    selectedCatalogDetail.isActive !== false
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                  }`}
                >
                  {selectedCatalogDetail.isActive !== false ? '🔴 Kalemi Pasife Al' : '✓ Kalemi Aktifleştir'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatalogItem(selectedCatalogDetail);
                    setSelectedCatalogDetail(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold flex items-center gap-1"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Kalemi Düzenle</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCatalogDetail(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 3: MASTER KALEM DÜZENLEME MODALI */}
      {editingCatalogItem && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>✏️ Master Malzeme Kalemini Düzenle</h3>
                  <p className={`text-xs ${textSub}`}>{editingCatalogItem.itemCode} — {editingCatalogItem.title}</p>
                </div>
              </div>

              <button onClick={() => setEditingCatalogItem(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditCatalogFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Kalem Kodu</label>
                  <input
                    type="text"
                    disabled
                    value={editingCatalogItem.itemCode}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-sky-400 opacity-60 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Kategori</label>
                  <select
                    value={editingCatalogItem.category}
                    onChange={(e) => setEditingCatalogItem({ ...editingCatalogItem, category: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Malzeme Kalem Adı</label>
                <input
                  type="text"
                  required
                  value={editingCatalogItem.title}
                  onChange={(e) => setEditingCatalogItem({ ...editingCatalogItem, title: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Ölçü Birimi</label>
                  <select
                    value={editingCatalogItem.unit}
                    onChange={(e) => setEditingCatalogItem({ ...editingCatalogItem, unit: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="m³">m³</option>
                    <option value="Ton">Ton</option>
                    <option value="m²">m²</option>
                    <option value="mt">mt</option>
                    <option value="ad">ad</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Tahmini Birim Fiyat (TL)</label>
                  <input
                    type="number"
                    required
                    value={editingCatalogItem.estimatedUnitPrice}
                    onChange={(e) => setEditingCatalogItem({ ...editingCatalogItem, estimatedUnitPrice: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-emerald-400 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Min. Stok Eşiği</label>
                  <input
                    type="number"
                    required
                    value={editingCatalogItem.minStockThreshold}
                    onChange={(e) => setEditingCatalogItem({ ...editingCatalogItem, minStockThreshold: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-amber-400 ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Kalem Açıklaması / Notlar</label>
                <textarea
                  rows={2}
                  value={editingCatalogItem.description || ''}
                  onChange={(e) => setEditingCatalogItem({ ...editingCatalogItem, description: e.target.value })}
                  className={`w-full rounded-xl p-3 border text-xs font-semibold ${inputBg}`}
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div>
                  <div className="font-bold text-slate-200">Kalem Aktiflik Durumu</div>
                  <div className="text-[10px] text-slate-400">Pasif yapılan kalemler şantiye malzeme talebi açılırken gizlenir.</div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCatalogItem({ ...editingCatalogItem, isActive: editingCatalogItem.isActive === false })}
                  className={`px-3.5 py-1.5 rounded-xl font-extrabold text-xs border transition-all ${
                    editingCatalogItem.isActive !== false
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  }`}
                >
                  {editingCatalogItem.isActive !== false ? '✓ Aktif Kalem' : '🔴 Pasif Kalem'}
                </button>
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setEditingCatalogItem(null)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-white font-extrabold shadow-md">
                  ✏️ Kalem Bilgilerini Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 4: GÜNLÜK / HAFTALIK STOK SAYIMI GİRİŞİ */}
      {showAuditModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>📋 Şantiye Günlük / Haftalık Stok Sayımı</h3>
                  <p className={`text-xs ${textSub}`}>Sahada kalan fiziki malzeme miktarını kaydedin.</p>
                </div>
              </div>

              <button onClick={() => setShowAuditModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAuditFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Sayım Yapılan Malzeme</label>
                <select
                  value={auditFormData.selectedInventoryId}
                  onChange={(e) => setAuditFormData({ ...auditFormData, selectedInventoryId: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  <option value="">-- Sayım Yapılacak Malzemeyi Seçin --</option>
                  {activeInventory.map((inv) => (
                    <option key={`inv-${inv.id}`} value={`inv:${inv.id}`}>
                      📦 {inv.materialTitle} — {inv.projectName} (Sistemdeki Stok: {inv.currentStock} {inv.unit})
                    </option>
                  ))}
                  {activeCatalog.map((cat) => (
                    <option key={`cat-${cat.id}`} value={`cat:${cat.id}`}>
                      🏷️ {cat.title} ({cat.itemCode}) — {cat.category} (Katalog Kalemi)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Tespit Edilen Fiziki Stok</label>
                  <input
                    type="number"
                    required
                    placeholder="Örn: 15"
                    value={auditFormData.countedStock}
                    onChange={(e) => setAuditFormData({ ...auditFormData, countedStock: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-extrabold text-emerald-400 text-base ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sayım Periyodu</label>
                  <select
                    value={auditFormData.auditPeriod}
                    onChange={(e) => setAuditFormData({ ...auditFormData, auditPeriod: e.target.value as any })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="DAILY">☀️ Günlük Stok Sayımı</option>
                    <option value="WEEKLY">📅 Haftalık Stok Sayımı</option>
                    <option value="MONTHLY">🗓️ Aylık Genel Sayım</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sayım Tarihi</label>
                  <input
                    type="date"
                    required
                    value={auditFormData.auditDate}
                    onChange={(e) => setAuditFormData({ ...auditFormData, auditDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sayımı Yapan Personel</label>
                  <input
                    type="text"
                    required
                    value={auditFormData.auditorName}
                    onChange={(e) => setAuditFormData({ ...auditFormData, auditorName: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Saha Notu / Açıklama</label>
                <textarea
                  rows={2}
                  placeholder="Örn: Kalan 15 ton demir A blok 3. kat döşeme donatısında kullanılacak..."
                  value={auditFormData.notes}
                  onChange={(e) => setAuditFormData({ ...auditFormData, notes: e.target.value })}
                  className={`w-full rounded-xl p-3 border text-xs font-semibold ${inputBg}`}
                />
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setShowAuditModal(false)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold shadow-md">
                  📋 Sayım Fişini İşle & Stoğu Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 5: YENİ SATİNALMA MALZEME KALEMİ EKLE */}
      {showAddCatalogModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>🏷️ Yeni Satınalma Malzeme Kalemi Tanımla</h3>
                  <p className={`text-xs ${textSub}`}>Satınalma kalem kataloğuna yeni ürün ekleyin.</p>
                </div>
              </div>

              <button onClick={() => setShowAddCatalogModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCatalogFormSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Kalem Kodu</label>
                  <input
                    type="text"
                    required
                    value={newCatalogData.itemCode}
                    onChange={(e) => setNewCatalogData({ ...newCatalogData, itemCode: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-sky-400 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Kategori</label>
                  <select
                    value={newCatalogData.category}
                    onChange={(e) => setNewCatalogData({ ...newCatalogData, category: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Malzeme Kalem Adı</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: C35/40 Hazır Beton"
                  value={newCatalogData.title}
                  onChange={(e) => setNewCatalogData({ ...newCatalogData, title: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Ölçü Birimi</label>
                  <select
                    value={newCatalogData.unit}
                    onChange={(e) => setNewCatalogData({ ...newCatalogData, unit: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="m³">m³</option>
                    <option value="Ton">Ton</option>
                    <option value="m²">m²</option>
                    <option value="mt">mt</option>
                    <option value="ad">ad</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Tahmini Birim Fiyat (TL)</label>
                  <input
                    type="number"
                    required
                    value={newCatalogData.estimatedUnitPrice}
                    onChange={(e) => setNewCatalogData({ ...newCatalogData, estimatedUnitPrice: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-emerald-400 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Min. Stok Eşiği</label>
                  <input
                    type="number"
                    required
                    value={newCatalogData.minStockThreshold}
                    onChange={(e) => setNewCatalogData({ ...newCatalogData, minStockThreshold: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-amber-400 ${inputBg}`}
                  />
                </div>
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setShowAddCatalogModal(false)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-extrabold shadow-md">
                  🏷️ Kalemi Kataloğa Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL 6: STOK DÜZELTME MODALI */}
      {editingStockItem && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>✏️ Depo Fiziki Stoğunu Güncelle</h3>
              <button onClick={() => setEditingStockItem(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStockUpdateSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <div className="text-slate-400">Malzeme Adı:</div>
                <div className="font-extrabold text-sm text-slate-200">{editingStockItem.materialTitle}</div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Güncel Fiziki Depo Stoğu ({editingStockItem.unit})</label>
                <input
                  type="number"
                  required
                  value={newStockVal}
                  onChange={(e) => setNewStockVal(parseFloat(e.target.value) || 0)}
                  className={`w-full rounded-xl px-3 py-2 border font-mono font-extrabold text-emerald-400 text-base ${inputBg}`}
                />
              </div>

              <div className={`p-4 border-t flex justify-end gap-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setEditingStockItem(null)} className="px-4 py-2 rounded-xl border font-bold">
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold shadow-md">
                  Stoğu Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
