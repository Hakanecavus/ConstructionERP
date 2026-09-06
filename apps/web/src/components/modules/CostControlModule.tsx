'use client';

import React, { useState } from 'react';
import {
  PieChart,
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  FileSpreadsheet,
  Edit,
  Trash2,
  Building2,
  Scale,
  ShieldAlert,
  CheckCircle2,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Percent,
  X,
} from 'lucide-react';
import { exportToCSV } from '../../utils/exportUtils';
import { CustomRole, hasPermission } from '../../types/rbac';

export interface ProjectBudgetItem {
  id: string;
  projectId: string;
  projectName: string;
  code: string; // e.g. POZ-101
  category: string; // e.g. 'Hazır Beton', 'Nervürlü İnşaat Demiri', 'Taşeron Hakediş', 'Kalıp Kerestesi & Plywood', 'Makine & Yakıt', 'İSG & Şantiye Gideri'
  title: string; // e.g. C35 Beton İmalatı Bütçesi
  allocatedBudget: number; // Target Baseline Budget (₺)
  targetQuantity?: number;
  unit?: string;
  unitTargetPrice?: number;
  notes?: string;
}

interface CostControlModuleProps {
  budgetItems: ProjectBudgetItem[];
  projects: any[];
  procurementCategories?: string[];
  purchaseOrders?: any[];
  threeWayMatches?: any[];
  subcontractorPayments?: any[];
  equipmentLogs?: any[];
  selectedProjectId: string;
  activeSelectedProjectName?: string;
  onAddBudgetItem: (item: ProjectBudgetItem) => void;
  onUpdateBudgetItem: (item: ProjectBudgetItem) => void;
  onDeleteBudgetItem: (id: string) => void;
  currentUserRole?: string;
  customRoles?: CustomRole[];
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  badgeGreen: string;
  badgeRose: string;
}

export const CostControlModule: React.FC<CostControlModuleProps> = ({
  budgetItems = [],
  projects = [],
  procurementCategories = [],
  purchaseOrders = [],
  threeWayMatches = [],
  subcontractorPayments = [],
  equipmentLogs = [],
  selectedProjectId,
  activeSelectedProjectName,
  onAddBudgetItem,
  onUpdateBudgetItem,
  onDeleteBudgetItem,
  currentUserRole,
  customRoles = [],
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
  badgeGreen,
  badgeRose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'HEALTHY' | 'WARNING' | 'OVERRUN'>('ALL');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ProjectBudgetItem | null>(null);

  const [newForm, setNewForm] = useState<Partial<ProjectBudgetItem>>({
    projectId: selectedProjectId !== 'ALL' ? selectedProjectId : projects[0]?.id || 'proj-1',
    code: `POZ-${Math.floor(100 + Math.random() * 900)}`,
    category: 'Hazır Beton',
    title: '',
    allocatedBudget: 500000,
    targetQuantity: 100,
    unit: 'm³',
    unitTargetPrice: 5000,
    notes: '',
  });

  // Helper: Calculate actual spent amount for a specific budget item or category & project
  const calculateActualSpent = (item: ProjectBudgetItem) => {
    // 1. PO Commitments & Matches
    const matchingPOs = purchaseOrders.filter(
      (po) =>
        (po.projectId === item.projectId || item.projectId === 'ALL') &&
        (po.category?.toLowerCase() === item.category.toLowerCase() ||
          po.materialTitle?.toLowerCase().includes(item.title.toLowerCase()) ||
          item.title?.toLowerCase().includes(po.materialTitle?.toLowerCase()))
    );
    const poTotal = matchingPOs.reduce((sum, po) => sum + (po.totalAmount || 0), 0);

    // 2. Approved Invoices (3-Way Matches)
    const matchingInvoices = threeWayMatches.filter(
      (m) =>
        (m.projectId === item.projectId || item.projectId === 'ALL') &&
        (m.category?.toLowerCase() === item.category.toLowerCase() ||
          m.materialTitle?.toLowerCase().includes(item.title.toLowerCase()))
    );
    const invoiceTotal = matchingInvoices.reduce((sum, m) => sum + (m.invoiceTotalPrice || m.poTotalPrice || 0), 0);

    // 3. Subcontractor Payments (if category is Taşeron)
    let subtotal = 0;
    if (item.category.includes('Taşeron') || item.category.includes('Hakediş')) {
      const matchingSubs = subcontractorPayments.filter(
        (sp) => sp.projectId === item.projectId || item.projectId === 'ALL'
      );
      subtotal = matchingSubs.reduce((sum, sp) => sum + (sp.netPayable || sp.amount || 0), 0);
    }

    // Actual spent is max between committed POs / invoices / subcontracts
    const spent = Math.max(poTotal, invoiceTotal, subtotal);
    return spent > 0 ? spent : 0;
  };

  // Filter budget items by project, category, status, and search query
  const projectFilteredItems = budgetItems.filter(
    (item) => selectedProjectId === 'ALL' || item.projectId === selectedProjectId
  );

  const processedItems = projectFilteredItems.map((item) => {
    const projObj = projects.find((p) => p.id === item.projectId);
    const spent = calculateActualSpent(item);
    const remaining = item.allocatedBudget - spent;
    const usagePercent = item.allocatedBudget > 0 ? Math.round((spent / item.allocatedBudget) * 100) : 0;

    let status: 'HEALTHY' | 'WARNING' | 'OVERRUN' = 'HEALTHY';
    if (usagePercent > 100) {
      status = 'OVERRUN';
    } else if (usagePercent >= 85) {
      status = 'WARNING';
    }

    return {
      ...item,
      projectName: projObj ? projObj.name : item.projectName || 'Şantiye Projesi',
      spent,
      remaining,
      usagePercent,
      status,
    };
  });

  const finalFilteredItems = processedItems.filter((item) => {
    const matchesSearch =
      item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.projectName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Calculate Overall Financial Totals
  const totalAllocatedBudget = projectFilteredItems.reduce((sum, i) => sum + i.allocatedBudget, 0);
  const totalSpent = processedItems.reduce((sum, i) => sum + i.spent, 0);
  const totalRemaining = totalAllocatedBudget - totalSpent;
  const overallUsagePercent = totalAllocatedBudget > 0 ? Math.round((totalSpent / totalAllocatedBudget) * 100) : 0;

  const overrunCount = processedItems.filter((i) => i.status === 'OVERRUN').length;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.title || !newForm.allocatedBudget) return;

    const projObj = projects.find((p) => p.id === newForm.projectId);

    const item: ProjectBudgetItem = {
      id: `budget-${Date.now()}`,
      projectId: newForm.projectId || projects[0]?.id || 'proj-1',
      projectName: projObj ? projObj.name : 'Maslak Towers Projesi',
      code: newForm.code || `POZ-${Math.floor(100 + Math.random() * 900)}`,
      category: newForm.category || 'Hazır Beton',
      title: newForm.title,
      allocatedBudget: Number(newForm.allocatedBudget) || 100000,
      targetQuantity: Number(newForm.targetQuantity) || 0,
      unit: newForm.unit || 'm³',
      unitTargetPrice: Number(newForm.unitTargetPrice) || 0,
      notes: newForm.notes || '',
    };

    onAddBudgetItem(item);
    setShowAddModal(false);
    setNewForm({
      projectId: selectedProjectId !== 'ALL' ? selectedProjectId : projects[0]?.id || 'proj-1',
      code: `POZ-${Math.floor(100 + Math.random() * 900)}`,
      category: 'Hazır Beton',
      title: '',
      allocatedBudget: 500000,
      targetQuantity: 100,
      unit: 'm³',
      unitTargetPrice: 5000,
      notes: '',
    });
  };

  const handleExportCSV = () => {
    const headers = [
      'Poz Kodu',
      'Şantiye Projesi',
      'Bütçe Kategori',
      'Bütçe Tanımı',
      'Hedef Bütçe (TL)',
      'Harcanan / Gerçekleşen (TL)',
      'Kalan Kullanılabilir Bütçe (TL)',
      'Bütçe Kullanım Oranı (%)',
      'Bütçe Durumu',
    ];

    const rows = finalFilteredItems.map((item) => [
      item.code,
      item.projectName,
      item.category,
      item.title,
      item.allocatedBudget,
      item.spent,
      item.remaining,
      `%${item.usagePercent}`,
      item.status === 'OVERRUN' ? 'Bütçe Aşımı (Risk)' : item.status === 'WARNING' ? 'Kritik Eşik' : 'Bütçe İçi (Sağlıklı)',
    ]);

    exportToCSV(`Santiye_Butce_vs_Gerceklesen_Sapma_Raporu_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* OVERRUN ALERT BANNER */}
      {overrunCount > 0 && (
        <div className="p-4 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-rose-400">⚠️ {overrunCount} Adet Bütçe Pozunda Aşım (Cost Overrun) Tespit Edildi!</h4>
              <p className={`text-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-700 font-medium'}`}>
                Seçili şantiyede bütçelenen tutarın üzerine çıkan pozlar mevcut. Lütfen bütçe limitlerini ve satınalmaları kontrol edin.
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter('OVERRUN')}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl shadow-md shrink-0 transition-all"
          >
            Aşan Pozları Göster
          </button>
        </div>
      )}

      {/* METRIC SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD 1: TOTAL ALLOCATED BUDGET */}
        <div className={`p-5 rounded-3xl border shadow-sm flex items-center justify-between ${cardBg}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-slate-400">Toplam Hedef Bütçe</span>
            <div className="text-xl font-mono font-black text-slate-100">
              ₺{totalAllocatedBudget.toLocaleString('tr-TR')}
            </div>
            <span className="text-[10px] text-slate-500 font-semibold">Proje bazlı planlanan baseline bütçe</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
            <PieChart className="w-6 h-6" />
          </div>
        </div>

        {/* CARD 2: TOTAL SPENT / ACTUAL */}
        <div className={`p-5 rounded-3xl border shadow-sm flex items-center justify-between ${cardBg}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-slate-400">Gerçekleşen Harcama</span>
            <div className="text-xl font-mono font-black text-amber-400">
              ₺{totalSpent.toLocaleString('tr-TR')}
            </div>
            <span className="text-[10px] text-amber-500/80 font-bold">PO + e-Fatura + Hakediş Toplamı</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* CARD 3: REMAINING BUDGET */}
        <div className={`p-5 rounded-3xl border shadow-sm flex items-center justify-between ${cardBg}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-slate-400">Kalan Kullanılabilir Bütçe</span>
            <div className={`text-xl font-mono font-black ${totalRemaining >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ₺{totalRemaining.toLocaleString('tr-TR')}
            </div>
            <span className="text-[10px] text-slate-500 font-semibold">Harcanabilir net kullanılabilir bakiye</span>
          </div>
          <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${totalRemaining >= 0 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
            <Scale className="w-6 h-6" />
          </div>
        </div>

        {/* CARD 4: OVERALL USAGE PERCENTAGE */}
        <div className={`p-5 rounded-3xl border shadow-sm flex items-center justify-between ${cardBg}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-slate-400">Genel Bütçe Kullanımı</span>
            <div className="text-xl font-mono font-black text-indigo-400">
              %{overallUsagePercent}
            </div>
            <div className="w-32 h-2 rounded-full bg-slate-800 border border-slate-700 overflow-hidden mt-1">
              <div
                className={`h-full rounded-full transition-all ${
                  overallUsagePercent > 100
                    ? 'bg-rose-500'
                    : overallUsagePercent >= 85
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, overallUsagePercent)}%` }}
              />
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Percent className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* MAIN COST CONTROL TABLE CARD */}
      <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
        {/* HEADER */}
        <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <div>
            <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
              <PieChart className="w-5 h-5 text-indigo-400" />
              <span>Şantiye Bütçe vs. Gerçekleşen Sapma Analizi (Cost Control)</span>
            </h3>
            <p className={`text-xs mt-0.5 ${textSub}`}>
              {selectedProjectId === 'ALL'
                ? 'Tüm şantiyelere ait poz bütçeleri, gerçekleşen PO/hakediş harcamaları ve bütçe aşım analizleri.'
                : `${activeSelectedProjectName || 'Seçili Şantiye'} projesinin poz bazlı maliyet kontrolü ve sapma oranları.`}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {hasPermission(currentUserRole || '', 'cost_control:add_budget', customRoles) && (
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-sky-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>+ Yeni Bütçe Pozu Ekle</span>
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

        {/* SEARCH & FILTER TOOLBAR */}
        <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Poz kodu, tanımı veya kategori ile ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            {/* STATUS FILTER */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className={`text-xs rounded-xl px-3 py-2 border font-bold ${inputBg}`}
            >
              <option value="ALL">Tüm Bütçe Durumları</option>
              <option value="HEALTHY">🟢 Sağlıklı (&lt; %85)</option>
              <option value="WARNING">🟡 Kritik Eşik (%85 - %100)</option>
              <option value="OVERRUN">🔴 Bütçe Aşımı (&gt; %100)</option>
            </select>

            {/* CATEGORY FILTER */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`text-xs rounded-xl px-3 py-2 border font-bold ${inputBg}`}
            >
              <option value="ALL">Tüm Bütçe Kategorileri</option>
              <option value="Hazır Beton">Hazır Beton</option>
              <option value="Nervürlü İnşaat Demiri">Nervürlü İnşaat Demiri</option>
              <option value="Kalıp Kerestesi & Plywood">Kalıp Kerestesi & Plywood</option>
              <option value="Taşeron Hakediş">Taşeron Hakediş</option>
              <option value="Makine & Ekipman">Makine & Ekipman</option>
              <option value="İSG & Şantiye Gideri">İSG & Şantiye Gideri</option>
            </select>
          </div>
        </div>

        {/* COST CONTROL TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4 whitespace-nowrap">Poz Kodu</th>
                <th className="py-4 px-4 whitespace-nowrap min-w-[200px]">Bütçe Poz Tanımı & Şantiye</th>
                <th className="py-4 px-4 whitespace-nowrap">Kategori</th>
                <th className="py-4 px-4 text-right whitespace-nowrap">Planlanan Bütçe</th>
                <th className="py-4 px-4 text-right whitespace-nowrap">Gerçekleşen Harcama</th>
                <th className="py-4 px-4 text-right whitespace-nowrap">Kalan Bakiye</th>
                <th className="py-4 px-4 text-center whitespace-nowrap min-w-[160px]">Bütçe İlerlemesi</th>
                <th className="py-4 px-4 text-center whitespace-nowrap">Durum</th>
                <th className="py-4 px-4 text-right whitespace-nowrap">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {finalFilteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun bütçe pozu kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                finalFilteredItems.map((item) => {
                  return (
                    <tr key={item.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                      <td className="py-4 px-4 font-mono font-extrabold text-indigo-400 whitespace-nowrap">{item.code}</td>
                      <td className={`py-4 px-4 font-bold whitespace-nowrap ${textTitle}`}>
                        <div className="font-extrabold text-slate-100 whitespace-nowrap">{item.title}</div>
                        <div className="text-[10px] text-slate-400 font-normal whitespace-nowrap">{item.projectName}</div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-slate-800 text-sky-400 border border-slate-700 whitespace-nowrap inline-flex items-center">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-slate-200 whitespace-nowrap">
                        ₺{item.allocatedBudget.toLocaleString('tr-TR')}
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-black text-amber-400 whitespace-nowrap">
                        ₺{item.spent.toLocaleString('tr-TR')}
                      </td>
                      <td className={`py-4 px-4 text-right font-mono font-bold whitespace-nowrap ${item.remaining >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        ₺{item.remaining.toLocaleString('tr-TR')}
                      </td>
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        <div className="w-36 mx-auto space-y-1">
                          <div className="flex justify-between text-[10px]">
                            <span className="text-slate-400 font-mono">₺{item.spent.toLocaleString('tr-TR')}</span>
                            <span className={`font-bold font-mono ${item.usagePercent > 100 ? 'text-rose-400' : item.usagePercent >= 85 ? 'text-amber-400' : 'text-emerald-400'}`}>
                              %{item.usagePercent}
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                item.usagePercent > 100
                                  ? 'bg-rose-500'
                                  : item.usagePercent >= 85
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min(100, item.usagePercent)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        {item.status === 'OVERRUN' ? (
                          <span className="bg-rose-500/10 text-rose-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-rose-500/30 whitespace-nowrap inline-flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5" /> Bütçe Aşımı
                          </span>
                        ) : item.status === 'WARNING' ? (
                          <span className="bg-amber-500/10 text-amber-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-amber-500/30 whitespace-nowrap inline-flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> Kritik Eşik
                          </span>
                        ) : (
                          <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full font-bold border border-emerald-500/30 whitespace-nowrap inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Bütçe İçi
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingItem(item)}
                            className={`p-1.5 rounded-xl border transition-colors ${
                              isDarkMode ? 'border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700' : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                            title="Bütçe Pozunu Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteBudgetItem(item.id)}
                            className="p-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors"
                            title="Bütçe Pozunu Sil"
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* MODAL 1: + YENİ BÜTÇE POZU EKLE */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <PieChart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>➕ Yeni Bütçe Pozu Ekle</h3>
                  <p className={`text-xs ${textSub}`}>Şantiyeye yeni hedef maliyet baseline bütçesi tanımlayın.</p>
                </div>
              </div>

              <button onClick={() => setShowAddModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Poz Kodu *</label>
                  <input
                    type="text"
                    required
                    value={newForm.code}
                    onChange={(e) => setNewForm({ ...newForm, code: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-indigo-400 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Hedef Şantiye *</label>
                  <select
                    value={newForm.projectId}
                    onChange={(e) => setNewForm({ ...newForm, projectId: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Bütçe Kategori *</label>
                  <select
                    value={newForm.category}
                    onChange={(e) => setNewForm({ ...newForm, category: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="Hazır Beton">Hazır Beton</option>
                    <option value="Nervürlü İnşaat Demiri">Nervürlü İnşaat Demiri</option>
                    <option value="Kalıp Kerestesi & Plywood">Kalıp Kerestesi & Plywood</option>
                    <option value="Taşeron Hakediş">Taşeron Hakediş</option>
                    <option value="Makine & Ekipman">Makine & Ekipman</option>
                    <option value="İSG & Şantiye Gideri">İSG & Şantiye Gideri</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Bütçe Poz Tanımı *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: C35 Beton İmalatı Bütçesi"
                    value={newForm.title}
                    onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Hedef Toplam Bütçe (TL) *</label>
                  <input
                    type="number"
                    required
                    value={newForm.allocatedBudget}
                    onChange={(e) => setNewForm({ ...newForm, allocatedBudget: parseFloat(e.target.value) || 0 })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-emerald-400 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Hedef Miktar & Birim</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={newForm.targetQuantity}
                      onChange={(e) => setNewForm({ ...newForm, targetQuantity: parseFloat(e.target.value) || 0 })}
                      className={`w-2/3 rounded-xl px-3 py-2 border font-mono font-bold ${inputBg}`}
                    />
                    <input
                      type="text"
                      value={newForm.unit}
                      onChange={(e) => setNewForm({ ...newForm, unit: e.target.value })}
                      className={`w-1/3 rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Notlar & Açıklama</label>
                <textarea
                  rows={2}
                  placeholder="Bütçe kabul notları veya şartları..."
                  value={newForm.notes}
                  onChange={(e) => setNewForm({ ...newForm, notes: e.target.value })}
                  className={`w-full rounded-xl p-3 border font-semibold ${inputBg}`}
                />
              </div>

              <div className={`pt-4 border-t flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border text-slate-400 hover:text-slate-200 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 text-white font-extrabold shadow-md flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Bütçe Pozunu Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ✏️ BÜTÇE POZUNU DÜZENLE */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>✏️ Bütçe Pozunu Düzenle ({editingItem.code})</h3>
                  <p className={`text-xs ${textSub}`}>Planlanan baseline bütçe ve poz tanımlarını güncelleyin.</p>
                </div>
              </div>

              <button onClick={() => setEditingItem(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateBudgetItem(editingItem);
                setEditingItem(null);
              }}
              className="p-6 space-y-4 text-xs font-semibold"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Poz Kodu</label>
                  <input
                    type="text"
                    required
                    value={editingItem.code}
                    onChange={(e) => setEditingItem({ ...editingItem, code: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-indigo-400 ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Hedef Şantiye</label>
                  <select
                    value={editingItem.projectId}
                    onChange={(e) => setEditingItem({ ...editingItem, projectId: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Bütçe Kategori</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    <option value="Hazır Beton">Hazır Beton</option>
                    <option value="Nervürlü İnşaat Demiri">Nervürlü İnşaat Demiri</option>
                    <option value="Kalıp Kerestesi & Plywood">Kalıp Kerestesi & Plywood</option>
                    <option value="Taşeron Hakediş">Taşeron Hakediş</option>
                    <option value="Makine & Ekipman">Makine & Ekipman</option>
                    <option value="İSG & Şantiye Gideri">İSG & Şantiye Gideri</option>
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Bütçe Poz Tanımı</label>
                  <input
                    type="text"
                    required
                    value={editingItem.title}
                    onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Hedef Toplam Bütçe (TL)</label>
                <input
                  type="number"
                  required
                  value={editingItem.allocatedBudget}
                  onChange={(e) => setEditingItem({ ...editingItem, allocatedBudget: parseFloat(e.target.value) || 0 })}
                  className={`w-full rounded-xl px-3 py-2 border font-mono font-bold text-emerald-400 ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Notlar & Açıklama</label>
                <textarea
                  rows={2}
                  value={editingItem.notes || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  className={`w-full rounded-xl p-3 border font-semibold ${inputBg}`}
                />
              </div>

              <div className={`pt-4 border-t flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl border text-slate-400 hover:text-slate-200 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-extrabold shadow-md flex items-center gap-1.5"
                >
                  <Edit className="w-4 h-4" />
                  <span>Değişiklikleri Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
