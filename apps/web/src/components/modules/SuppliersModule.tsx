'use client';

import React, { useState } from 'react';
import {
  Building2,
  Plus,
  Filter,
  X,
  Printer,
  FileSpreadsheet,
  Edit,
  Trash2,
  Eye,
  Search,
  DollarSign,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Calendar,
  Check,
  AlertCircle,
  FileText,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Receipt,
  Scale,
  ShieldCheck,
  CheckCircle2,
  Briefcase,
  Layers,
  Send,
  UserCheck,
  ShoppingCart,
  FileSearch,
} from 'lucide-react';
import { exportToCSV } from '../../utils/exportUtils';
import { CustomRole, hasPermission } from '../../types/rbac';
import { PurchaseOrder, ThreeWayMatchItem } from './ProcurementModule';

export interface SupplierLedgerEntry {
  id: string;
  supplierId: string;
  date: string;
  documentNo: string; // e.g. FT-2026-0891, PO-2026-003, DEK-9941
  type: 'INVOICE' | 'PAYMENT' | 'RETURN' | 'OPENING'; // Fatura Borcu, Ödeme / Dekont, İade, Açılış
  description: string;
  debit: number; // Borç (₺) - Firmaya olan borcumuz (Fatura tutarı)
  credit: number; // Alacak (₺) - Firmaya yaptığımız ödeme / Havale
  runningBalance: number; // Kümülatif Bakiye (₺)
  createdBy?: string;
}

export interface Supplier {
  id: string;
  supplierCode: string; // e.g. TED-001
  companyName: string; // e.g. Oyak Beton A.Ş.
  category: string; // e.g. Hazır Beton, Demir & Çelik, İzolasyon, Yapı Malzemeleri
  taxOffice: string; // e.g. Büyük Mükellefler V.D.
  taxNumber: string; // e.g. 6480029411
  contactPerson: string; // e.g. Mehmet Yılmaz
  phone: string; // e.g. 0532 555 1234
  email: string; // e.g. muhasebe@oyakbeton.com.tr
  address: string; // e.g. Maslak Mah. Büyükdere Cad. No:142 Sarıyer/İstanbul
  iban: string; // e.g. TR33 0006 2000 0000 1234 5678 90
  paymentTermDays: number; // Vade Süresi (Gün) e.g. 30, 45, 60
  isActive: boolean;
  notes?: string;
  createdDate: string;

  // Live Current Account Summary (Cari Hesap Özeti)
  totalInvoiced: number; // Toplam Borçlandırılan Fatura Tutarı (₺)
  totalPaid: number; // Toplam Yapılan Ödeme / Dekont Tutarı (₺)
  balance: number; // Net Bakiye (₺ = totalInvoiced - totalPaid)
  ledgerEntries: SupplierLedgerEntry[];
}

interface SuppliersModuleProps {
  suppliers: Supplier[];
  purchaseOrders?: PurchaseOrder[];
  threeWayMatches?: ThreeWayMatchItem[];
  categories: string[];
  onAddSupplier: (newSupplier: Partial<Supplier>) => void;
  onUpdateSupplier: (updatedSupplier: Supplier) => void;
  onAddLedgerEntry: (supplierId: string, entry: Partial<SupplierLedgerEntry>) => void;
  currentUserRole?: string;
  customRoles?: CustomRole[];
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  badgeCoral: string;
  badgeGreen: string;
  badgeRose: string;
}

export const SuppliersModule: React.FC<SuppliersModuleProps> = ({
  suppliers,
  purchaseOrders = [],
  threeWayMatches = [],
  categories,
  onAddSupplier,
  onUpdateSupplier,
  onAddLedgerEntry,
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
  badgeCoral,
  badgeGreen,
  badgeRose,
}) => {
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PASSIVE'>('ALL');

  // Modals State
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  // Selected Detail Supplier Modal State (360° Profile Modal inside which tabs reside)
  const [selectedDetailSupplier, setSelectedDetailSupplier] = useState<Supplier | null>(null);
  const [detailSubTab, setDetailSubTab] = useState<'LEDGER' | 'INFO' | 'ORDERS' | 'INVOICES'>('LEDGER');

  // New Ledger Entry Modal (Inside Supplier Detail Modal)
  const [showAddLedgerModal, setShowAddLedgerModal] = useState(false);
  const [ledgerModalType, setLedgerModalType] = useState<'PAYMENT' | 'INVOICE'>('PAYMENT');

  // New Supplier Form State
  const [newSupplierForm, setNewSupplierForm] = useState<Partial<Supplier>>({
    companyName: '',
    category: categories[0] || 'Hazır Beton',
    taxOffice: '',
    taxNumber: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    iban: '',
    paymentTermDays: 30,
    isActive: true,
    notes: '',
  });

  // New Ledger Transaction Form State
  const [ledgerForm, setLedgerForm] = useState({
    date: new Date().toISOString().split('T')[0],
    documentNo: '',
    amount: 0,
    description: '',
  });

  // Filtered Suppliers List for main table
  const filteredSuppliers = suppliers.filter((s) => {
    const matchesSearch =
      !searchQuery ||
      s.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.supplierCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.taxNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.contactPerson.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || s.category === categoryFilter;
    const matchesStatus =
      statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? s.isActive !== false : s.isActive === false);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Matched POs for selected detail supplier
  const activeSupplierPOs = selectedDetailSupplier
    ? purchaseOrders.filter((po) =>
        po.supplierName.toLowerCase().includes(selectedDetailSupplier.companyName.toLowerCase()) ||
        selectedDetailSupplier.companyName.toLowerCase().includes(po.supplierName.toLowerCase())
      )
    : [];

  // Matched Invoices for selected detail supplier
  const activeSupplierInvoices = selectedDetailSupplier
    ? threeWayMatches.filter((m) =>
        m.supplierName.toLowerCase().includes(selectedDetailSupplier.companyName.toLowerCase()) ||
        selectedDetailSupplier.companyName.toLowerCase().includes(m.supplierName.toLowerCase())
      )
    : [];

  // Summary Metrics
  const totalBalanceOverall = suppliers.reduce((sum, s) => sum + (s.balance || 0), 0);
  const totalInvoicedOverall = suppliers.reduce((sum, s) => sum + (s.totalInvoiced || 0), 0);
  const totalPaidOverall = suppliers.reduce((sum, s) => sum + (s.totalPaid || 0), 0);

  const handleExportSuppliersCSV = () => {
    const dataToExport = filteredSuppliers.map((s) => [
      s.supplierCode,
      s.companyName,
      s.category,
      s.taxOffice,
      s.taxNumber,
      s.contactPerson,
      s.phone,
      s.email,
      s.totalInvoiced,
      s.totalPaid,
      s.balance,
      s.isActive ? 'Aktif' : 'Pasif',
    ]);
    const headers = [
      'Tedarikçi Kodu',
      'Firma Ünvanı',
      'Kategori',
      'Vergi Dairesi',
      'Vergi No',
      'İletişim Kişisi',
      'Telefon',
      'E-Posta',
      'Toplam Fatura (₺)',
      'Toplam Ödenen (₺)',
      'Net Bakiye (₺)',
      'Durum',
    ];
    exportToCSV(`Tedarikci_Ana_Verileri_${new Date().toISOString().split('T')[0]}`, headers, dataToExport);
  };

  const handleCreateSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplierForm.companyName) return;

    onAddSupplier(newSupplierForm);
    setShowAddSupplierModal(false);
    setNewSupplierForm({
      companyName: '',
      category: categories[0] || 'Hazır Beton',
      taxOffice: '',
      taxNumber: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      iban: '',
      paymentTermDays: 30,
      isActive: true,
      notes: '',
    });
  };

  const handleEditSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupplier) return;

    onUpdateSupplier(editingSupplier);
    setEditingSupplier(null);
  };

  const handleAddLedgerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDetailSupplier || !ledgerForm.amount || !ledgerForm.documentNo) return;

    const isPayment = ledgerModalType === 'PAYMENT';
    const entry: Partial<SupplierLedgerEntry> = {
      date: ledgerForm.date,
      documentNo: ledgerForm.documentNo,
      type: isPayment ? 'PAYMENT' : 'INVOICE',
      description: ledgerForm.description || (isPayment ? 'Banka Havalesi / Ödeme Dekontu' : 'Tedarikçi e-Faturası Borcu'),
      debit: isPayment ? 0 : ledgerForm.amount,
      credit: isPayment ? ledgerForm.amount : 0,
      createdBy: 'Ahmet Yılmaz (Satınalma Müdürü)',
    };

    onAddLedgerEntry(selectedDetailSupplier.id, entry);

    // Live update selectedDetailSupplier state in modal
    const updatedLedger = selectedDetailSupplier.ledgerEntries || [];
    const debit = isPayment ? 0 : ledgerForm.amount;
    const credit = isPayment ? ledgerForm.amount : 0;
    const newInvoiced = (selectedDetailSupplier.totalInvoiced || 0) + debit;
    const newPaid = (selectedDetailSupplier.totalPaid || 0) + credit;
    const newBal = newInvoiced - newPaid;

    const createdEntry: SupplierLedgerEntry = {
      id: `led-${Date.now()}`,
      supplierId: selectedDetailSupplier.id,
      date: ledgerForm.date,
      documentNo: ledgerForm.documentNo,
      type: isPayment ? 'PAYMENT' : 'INVOICE',
      description: entry.description || '',
      debit,
      credit,
      runningBalance: newBal,
    };

    setSelectedDetailSupplier({
      ...selectedDetailSupplier,
      totalInvoiced: newInvoiced,
      totalPaid: newPaid,
      balance: newBal,
      ledgerEntries: [createdEntry, ...updatedLedger],
    });

    setShowAddLedgerModal(false);
    setLedgerForm({
      date: new Date().toISOString().split('T')[0],
      documentNo: '',
      amount: 0,
      description: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-5 rounded-3xl border shadow-sm flex items-center justify-between ${cardBg}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-slate-400">Toplam Borçandırılan Fatura</span>
            <div className="text-xl font-mono font-black text-rose-500">
              ₺{totalInvoicedOverall.toLocaleString('tr-TR')}
            </div>
            <span className="text-[10px] text-slate-500 font-semibold">Kesilen e-faturalar toplamı</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>

        <div className={`p-5 rounded-3xl border shadow-sm flex items-center justify-between ${cardBg}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-slate-400">Toplam Yapılan Ödemeler</span>
            <div className="text-xl font-mono font-black text-emerald-500">
              ₺{totalPaidOverall.toLocaleString('tr-TR')}
            </div>
            <span className="text-[10px] text-slate-500 font-semibold">Ödenen dekont & havaleler</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
        </div>

        <div className={`p-5 rounded-3xl border shadow-sm flex items-center justify-between ${cardBg}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-slate-400">Net Cari Açık / Bakiye</span>
            <div className="text-xl font-mono font-black text-sky-400">
              ₺{totalBalanceOverall.toLocaleString('tr-TR')}
            </div>
            <span className="text-[10px] text-slate-500 font-semibold">Ödenecek toplam net cari bakiye</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
            <Scale className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* MAIN SUPPLIERS MASTER TABLE CARD */}
      <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
        {/* HEADER */}
        <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <div>
            <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
              <Building2 className="w-5 h-5 text-indigo-400" />
              <span>Tedarikçi Ana Verileri & Cari Liste Kataloğu</span>
            </h3>
            <p className={`text-xs mt-0.5 ${textSub}`}>
              Tedarikçi firmaların kartlarını görün; detay ikonuna basarak cari ekstre, sipariş ve e-fatura hareketlerini inceleyin.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAddSupplierModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-sky-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Tedarikçi Firma Ekle</span>
            </button>

            <button
              onClick={handleExportSuppliersCSV}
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
              placeholder="Firma ünvanı, vergi no veya yetkili adı ile ara..."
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
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`text-xs rounded-xl px-3 py-2 border font-bold ${inputBg}`}
            >
              <option value="ALL">🌐 Tüm Kategoriler</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  📦 {c}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className={`text-xs rounded-xl px-3 py-2 border font-bold ${inputBg}`}
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="ACTIVE">✅ Sadece Aktifler</option>
              <option value="PASSIVE">🔴 Sadece Pasifler</option>
            </select>
          </div>
        </div>

        {/* SUPPLIERS MASTER TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100'}`}>
                <th className="py-4 px-4 whitespace-nowrap">Tedarikçi Kodu</th>
                <th className="py-4 px-4 whitespace-nowrap min-w-[200px]">Firma Ünvanı</th>
                <th className="py-4 px-4 whitespace-nowrap">Kategori</th>
                <th className="py-4 px-4 text-right whitespace-nowrap">Cari Net Bakiye</th>
                <th className="py-4 px-4 text-center whitespace-nowrap">Durum</th>
                <th className="py-4 px-4 text-right whitespace-nowrap">İşlemler</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 font-semibold">
                    Aramanıza uygun tedarikçi firma bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((s) => (
                  <tr key={s.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                    <td className="py-4 px-4 font-mono font-extrabold text-indigo-400 whitespace-nowrap">{s.supplierCode}</td>
                    <td className={`py-4 px-4 font-bold whitespace-nowrap ${textTitle}`}>
                      <button
                        onClick={() => {
                          setSelectedDetailSupplier(s);
                          setDetailSubTab('INFO');
                        }}
                        className="flex items-center gap-2 text-left hover:text-indigo-400 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 group-hover:scale-110 transition-transform">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-extrabold text-slate-100 group-hover:text-indigo-400 whitespace-nowrap">{s.companyName}</div>
                          <div className="text-[10px] text-slate-400 font-mono whitespace-nowrap">Vade: {s.paymentTermDays} Gün</div>
                        </div>
                      </button>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-slate-800 text-sky-400 border border-slate-700 whitespace-nowrap inline-flex items-center">
                        {s.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-black text-sm text-sky-400 whitespace-nowrap">
                      ₺{(s.balance || 0).toLocaleString('tr-TR')}
                    </td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      {s.isActive !== false ? (
                        <span className={badgeGreen}>✅ Aktif</span>
                      ) : (
                        <span className={badgeRose}>🔴 Pasif</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* CARİ EKSTRE BUTONU */}
                        <button
                          onClick={() => {
                            setSelectedDetailSupplier(s);
                            setDetailSubTab('LEDGER');
                          }}
                          className="px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 font-extrabold text-xs rounded-xl border border-indigo-500/30 flex items-center gap-1 transition-all"
                          title="Tedarikçi Cari Ekstresini Aç"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Cari Ekstre</span>
                        </button>

                        {/* DETAY GÖR (GÖZ İKONU -> OPEN PROFILE MODAL) */}
                        <button
                          onClick={() => {
                            setSelectedDetailSupplier(s);
                            setDetailSubTab('INFO');
                          }}
                          className="p-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-colors"
                          title="Firma Profil Detaylarını Aç"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* DÜZENLE (PASİFE ALMA / GÜNCELLEME İÇERİSİNDE) */}
                        <button
                          onClick={() => setEditingSupplier(s)}
                          className="p-1.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                          title="Firma Kartını Düzenle (Pasife Al / Güncelle)"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 🌟 360° TEDARİKÇİ CARİ DETAY POPUP MODALI (SUB-TABLAR BU MODALIN İÇİNDE!) 🌟 */}
      {/* ========================================================================= */}
      {selectedDetailSupplier && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col ${cardBg}`}>
            {/* MODAL HEADER */}
            <div className={`p-6 border-b flex items-center justify-between shrink-0 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-indigo-400">{selectedDetailSupplier.supplierCode}</span>
                    <h3 className={`font-black text-lg ${textTitle}`}>{selectedDetailSupplier.companyName}</h3>
                    {selectedDetailSupplier.isActive !== false ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Aktif Tedarikçi
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        Pasif
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${textSub}`}>{selectedDetailSupplier.category} — Vade Süresi: {selectedDetailSupplier.paymentTermDays} Gün</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedDetailSupplier(null)}
                className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'hover:bg-slate-800 border-slate-700 text-slate-400' : 'hover:bg-slate-100 border-slate-200 text-slate-500'}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MODAL SUMMARY KPI BAR FOR THIS SUPPLIER */}
            <div className={`p-4 border-b grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0 text-xs ${isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-100/90 border-slate-200'}`}>
              <div className={`p-3 rounded-2xl border ${isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <span className={`text-[10px] uppercase font-extrabold block ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Vergi Dairesi / No</span>
                <span className={`font-mono font-bold truncate block ${textTitle}`}>
                  {selectedDetailSupplier.taxOffice || '—'} / {selectedDetailSupplier.taxNumber || '—'}
                </span>
              </div>

              <div className={`p-3 rounded-2xl border ${isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <span className={`text-[10px] uppercase font-extrabold block ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Toplam Kesilen Fatura</span>
                <span className="font-mono font-black text-rose-500 block">
                  ₺{(selectedDetailSupplier.totalInvoiced || 0).toLocaleString('tr-TR')}
                </span>
              </div>

              <div className={`p-3 rounded-2xl border ${isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <span className={`text-[10px] uppercase font-extrabold block ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Toplam Yapılan Ödeme</span>
                <span className="font-mono font-black text-emerald-500 block">
                  ₺{(selectedDetailSupplier.totalPaid || 0).toLocaleString('tr-TR')}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/30">
                <span className="text-[10px] text-indigo-500 font-extrabold uppercase block">Net Cari Bakiye</span>
                <span className="font-mono font-black text-sky-500 text-sm block">
                  ₺{(selectedDetailSupplier.balance || 0).toLocaleString('tr-TR')}
                </span>
              </div>
            </div>

            {/* INTERNAL SUB-TABS STRIP INSIDE THE DETAIL MODAL */}
            <div className={`px-6 pt-3 border-b flex items-center gap-6 shrink-0 overflow-x-auto ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <button
                onClick={() => setDetailSubTab('INFO')}
                className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 whitespace-nowrap ${
                  detailSubTab === 'INFO' ? 'border-indigo-500 text-indigo-500' : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>📋 Firma Künyesi & İletişim</span>
              </button>

              <button
                onClick={() => setDetailSubTab('LEDGER')}
                className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 whitespace-nowrap ${
                  detailSubTab === 'LEDGER' ? 'border-indigo-500 text-indigo-500' : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>⚖️ Cari Ekstre & Borç/Alacak ({selectedDetailSupplier.ledgerEntries?.length || 0})</span>
              </button>

              <button
                onClick={() => setDetailSubTab('ORDERS')}
                className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 whitespace-nowrap ${
                  detailSubTab === 'ORDERS' ? 'border-indigo-500 text-indigo-500' : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShoppingCart className="w-4 h-4 text-sky-500" />
                <span>📑 Sipariş Geçmişi ({activeSupplierPOs.length})</span>
              </button>

              <button
                onClick={() => setDetailSubTab('INVOICES')}
                className={`pb-3 text-xs font-black flex items-center gap-1.5 transition-all border-b-2 whitespace-nowrap ${
                  detailSubTab === 'INVOICES' ? 'border-indigo-500 text-indigo-500' : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-4 h-4 text-rose-500" />
                <span>🧾 Gelen e-Faturalar ({activeSupplierInvoices.length})</span>
              </button>
            </div>

            {/* MODAL CONTENT BODY */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs font-semibold flex-1">
              {/* TAB: CARİ EKSTRE & HESAP DÖKÜMÜ */}
              {detailSubTab === 'LEDGER' && (
                <div className="space-y-4">
                  {/* LEDGER SECTION ACTION HEADER BAR */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-slate-200 font-extrabold text-xs">
                      <Receipt className="w-4 h-4 text-indigo-400" />
                      <span>Cari Hesap Ekstre Döküm Hareketleri</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setLedgerModalType('PAYMENT');
                          setShowAddLedgerModal(true);
                        }}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                      >
                        <ArrowDownLeft className="w-4 h-4" />
                        <span>💸 Ödeme İşle</span>
                      </button>
                      <button
                        onClick={() => {
                          setLedgerModalType('INVOICE');
                          setShowAddLedgerModal(true);
                        }}
                        className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                        <span>📄 Fatura Borcu İşle</span>
                      </button>
                    </div>
                  </div>

                  {/* LEDGER TABLE */}
                  <div className="rounded-2xl border border-slate-800 overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-[11px] font-extrabold uppercase tracking-wider bg-slate-950 text-slate-400 whitespace-nowrap">
                          <th className="py-3.5 px-4 whitespace-nowrap">Tarih</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">Belge / Fatura No</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">İşlem Türü</th>
                          <th className="py-3.5 px-4 min-w-[200px]">Açıklama / Detay</th>
                          <th className="py-3.5 px-4 text-right whitespace-nowrap">Borç (Fatura ₺)</th>
                          <th className="py-3.5 px-4 text-right whitespace-nowrap">Alacak (Ödeme ₺)</th>
                          <th className="py-3.5 px-4 text-right whitespace-nowrap">Kümülatif Bakiye (₺)</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
                        {!selectedDetailSupplier.ledgerEntries || selectedDetailSupplier.ledgerEntries.length === 0 ? (
                          <tr>
                            <td colSpan={7} className={`p-8 text-center font-semibold ${textSub}`}>
                              Bu tedarikçi firmaya ait henüz kaydedilmiş herhangi bir cari ekstre hareketi bulunmamaktadır.
                            </td>
                          </tr>
                        ) : (
                          selectedDetailSupplier.ledgerEntries.map((entry) => (
                            <tr key={entry.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                              <td className={`py-3.5 px-4 font-mono font-bold whitespace-nowrap ${textTitle}`}>{entry.date}</td>
                              <td className="py-3.5 px-4 font-mono font-bold text-indigo-400 whitespace-nowrap">{entry.documentNo}</td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {entry.type === 'INVOICE' ? (
                                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/30 whitespace-nowrap inline-flex items-center gap-1">
                                    📄 Fatura Borcu
                                  </span>
                                ) : entry.type === 'PAYMENT' ? (
                                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 whitespace-nowrap inline-flex items-center gap-1">
                                    💸 Yapılan Ödeme
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-sky-500/20 text-sky-400 border border-sky-500/30 whitespace-nowrap inline-flex items-center gap-1">
                                    ⚖️ Açılış Bakiyesi
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 font-medium text-slate-200">{entry.description}</td>
                              <td className="py-3.5 px-4 text-right font-mono font-bold text-rose-400 whitespace-nowrap">
                                {entry.debit > 0 ? `₺${entry.debit.toLocaleString('tr-TR')}` : '—'}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                                {entry.credit > 0 ? `₺${entry.credit.toLocaleString('tr-TR')}` : '—'}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono font-black text-sky-300 whitespace-nowrap">
                                ₺{(entry.runningBalance || 0).toLocaleString('tr-TR')}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB: FİRMA KÜNYESİ & İLETİŞİM */}
              {detailSubTab === 'INFO' && (
                <div className="space-y-4">
                  <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className={`flex items-center gap-2 font-extrabold text-xs ${textTitle}`}>
                      <Building2 className="w-4 h-4 text-indigo-500" />
                      <span>{selectedDetailSupplier.companyName} — Resmi Künye ve İletişim Bilgileri</span>
                    </div>

                    <button
                      onClick={() => setEditingSupplier(selectedDetailSupplier)}
                      className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                    >
                      <Edit className="w-4 h-4" />
                      <span>✏️ Firma Kartını Düzenle</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`p-4 rounded-2xl border space-y-3 ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <h4 className="font-black text-xs text-indigo-500 uppercase tracking-wider">🏢 Resmi Mükellef Bilgileri</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Tedarikçi Kodu:</span>
                        <span className="font-mono font-extrabold text-indigo-500">{selectedDetailSupplier.supplierCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Resmi Ünvanı:</span>
                        <span className={`font-bold ${textTitle}`}>{selectedDetailSupplier.companyName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Kategori:</span>
                        <span className="text-sky-500 font-bold">{selectedDetailSupplier.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Vergi Dairesi:</span>
                        <span className={textTitle}>{selectedDetailSupplier.taxOffice || 'Belirtilmedi'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Vergi Numarası / VKN:</span>
                        <span className={`font-mono font-bold ${textTitle}`}>{selectedDetailSupplier.taxNumber || 'Belirtilmedi'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Ödeme Vadesi:</span>
                        <span className="font-mono font-bold text-amber-500">{selectedDetailSupplier.paymentTermDays} Gün</span>
                      </div>
                    </div>
                  </div>

                  <div className={`p-4 rounded-2xl border space-y-3 ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <h4 className="font-black text-xs text-emerald-500 uppercase tracking-wider">📞 İletişim & Banka Bilgileri</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Yetkili İletişim Kişisi:</span>
                        <span className={`font-bold ${textTitle}`}>{selectedDetailSupplier.contactPerson || 'Belirtilmedi'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Telefon:</span>
                        <span className={`font-mono ${textTitle}`}>{selectedDetailSupplier.phone || 'Belirtilmedi'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>E-Posta:</span>
                        <span className="text-indigo-500 font-bold">{selectedDetailSupplier.email || 'Belirtilmedi'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className={isDarkMode ? 'text-slate-400' : 'text-slate-600 font-semibold'}>Banka IBAN:</span>
                        <span className="font-mono font-bold text-emerald-500">{selectedDetailSupplier.iban || 'Belirtilmedi'}</span>
                      </div>
                    </div>
                  </div>

                  {selectedDetailSupplier.address && (
                    <div className={`md:col-span-2 p-4 rounded-2xl border space-y-1 ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <h4 className={`font-black text-xs uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>📍 Firma Resmi Adresi:</h4>
                      <p className={`font-medium ${textTitle}`}>{selectedDetailSupplier.address}</p>
                    </div>
                  )}

                  {selectedDetailSupplier.notes && (
                    <div className={`md:col-span-2 p-4 rounded-2xl border space-y-1 ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <h4 className="font-black text-xs text-amber-500 uppercase">📝 Özel Notlar & Şartlar:</h4>
                      <p className={`font-medium italic ${textTitle}`}>{selectedDetailSupplier.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

              {/* TAB 3: GEÇMİŞ SATİNALMA SİPARİŞLERİ */}
              {detailSubTab === 'ORDERS' && (
                <div className="rounded-2xl border border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-extrabold uppercase tracking-wider bg-slate-950 text-slate-400">
                        <th className="py-3.5 px-4">PO Sipariş No</th>
                        <th className="py-3.5 px-4">Şantiye Projesi</th>
                        <th className="py-3.5 px-4">Malzeme Tanımı</th>
                        <th className="py-3.5 px-4 text-center">Miktar</th>
                        <th className="py-3.5 px-4 text-right">Birim Fiyat (₺)</th>
                        <th className="py-3.5 px-4 text-right">Toplam Tutar (₺)</th>
                        <th className="py-3.5 px-4 text-center">Durum</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
                      {activeSupplierPOs.length === 0 ? (
                        <tr>
                          <td colSpan={7} className={`p-8 text-center font-semibold ${textSub}`}>
                            Bu tedarikçiye verilmiş henüz kayıtlı bir Satınalma Siparişi (PO) bulunmamaktadır.
                          </td>
                        </tr>
                      ) : (
                        activeSupplierPOs.map((po) => (
                          <tr key={po.id} className={`transition-colors ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                            <td className="py-3.5 px-4 font-mono font-bold text-sky-500">{po.poNumber}</td>
                            <td className={`py-3.5 px-4 font-bold ${textTitle}`}>{po.projectName}</td>
                            <td className={`py-3.5 px-4 font-bold ${textTitle}`}>{po.materialTitle}</td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-sky-500">
                              {po.quantity} {po.unit}
                            </td>
                            <td className={`py-3.5 px-4 text-right font-mono font-bold ${textSub}`}>
                              ₺{(po.unitPrice || 0).toLocaleString('tr-TR')}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-500">
                              ₺{(po.totalAmount || 0).toLocaleString('tr-TR')}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              {po.status === 'COMPLETED' ? (
                                <span className={badgeGreen}>✓ Tam Teslim Alındı</span>
                              ) : (
                                <span className="bg-amber-500/20 text-amber-500 text-[10px] px-2 py-0.5 rounded-full font-bold border border-amber-500/30">
                                  ⏳ Teslimat Bekliyor ({po.receivedQuantity}/{po.quantity} {po.unit})
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* TAB 4: GELEN E-FATURALAR */}
              {detailSubTab === 'INVOICES' && (
                <div className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${
                        isDarkMode ? 'border-slate-800 bg-slate-950 text-slate-400' : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}>
                        <th className="py-3.5 px-4">Fatura No</th>
                        <th className="py-3.5 px-4">Fatura Tarihi</th>
                        <th className="py-3.5 px-4">İlişkili PO No</th>
                        <th className="py-3.5 px-4">Malzeme / İrsaliye</th>
                        <th className="py-3.5 px-4 text-center">Fatura Miktarı</th>
                        <th className="py-3.5 px-4 text-right">Fatura Tutarı (₺)</th>
                        <th className="py-3.5 px-4 text-center">Eşleşme Durumu</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
                      {activeSupplierInvoices.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                            Bu tedarikçiye ait kaydedilmiş herhangi bir e-Fatura veya 3-Way Eşleştirme kaydı bulunamadı.
                          </td>
                        </tr>
                      ) : (
                        activeSupplierInvoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-rose-400">{inv.invoiceNo || 'FAT-PENDING'}</td>
                            <td className="py-3.5 px-4 font-mono text-slate-300">{inv.invoiceDate || inv.receivedDate}</td>
                            <td className="py-3.5 px-4 font-mono font-bold text-sky-400">{inv.poNumber}</td>
                            <td className="py-3.5 px-4 font-bold text-slate-200">
                              <div>{inv.materialTitle}</div>
                              <div className="text-[10px] text-slate-400 font-mono">İrsaliye: {inv.deliverySlipNo}</div>
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-sky-300">
                              {inv.invoiceQuantity || inv.receivedQuantity} {inv.unit}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono font-black text-rose-400">
                              ₺{(inv.invoiceTotalPrice || inv.poTotalPrice).toLocaleString('tr-TR')}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              {inv.status === 'MATCHED' ? (
                                <span className={badgeGreen}>✓ 3-Way Eşleşti (Onaylı)</span>
                              ) : inv.status === 'QUANTITY_MISMATCH' ? (
                                <span className={badgeRose}>⚠️ Miktar Uyuşmazlığı ({inv.quantityDiscrepancy} {inv.unit})</span>
                              ) : (
                                <span className="bg-amber-500/20 text-amber-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-amber-500/30">
                                  ⏳ Eşleşme Bekliyor
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className={`p-4 border-t flex justify-end shrink-0 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button
                type="button"
                onClick={() => setSelectedDetailSupplier(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors"
              >
                Pencereyi Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: YENİ TEDARİKÇİ FİRMA EKLE */}
      {showAddSupplierModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-2xl overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>Yeni Tedarikçi Firma Tanımla</h3>
                  <p className={`text-xs ${textSub}`}>Sisteme yeni malzeme/hizmet tedarikçi firma kartı ekleyin.</p>
                </div>
              </div>

              <button onClick={() => setShowAddSupplierModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSupplierSubmit} className="p-6 space-y-4 text-xs font-semibold max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Firma Resmi Ünvanı *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Oyak Beton A.Ş."
                    value={newSupplierForm.companyName}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, companyName: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Tedarikçi Kategorisi *</label>
                  <select
                    value={newSupplierForm.category}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, category: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2.5 border font-bold ${inputBg}`}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        📦 {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Vergi Dairesi</label>
                  <input
                    type="text"
                    placeholder="Örn: Büyük Mükellefler V.D."
                    value={newSupplierForm.taxOffice}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, taxOffice: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Vergi Numarası / VKN</label>
                  <input
                    type="text"
                    placeholder="Örn: 6480029411"
                    value={newSupplierForm.taxNumber}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, taxNumber: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Firma İletişim Kişisi (Yetkili)</label>
                  <input
                    type="text"
                    placeholder="Örn: Mehmet Yılmaz (Satınalma Müdürü)"
                    value={newSupplierForm.contactPerson}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, contactPerson: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>İletişim Telefonu</label>
                  <input
                    type="text"
                    placeholder="Örn: 0532 555 1234"
                    value={newSupplierForm.phone}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, phone: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>E-Posta Adresi</label>
                  <input
                    type="email"
                    placeholder="Örn: siparis@oyakbeton.com.tr"
                    value={newSupplierForm.email}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, email: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Ödeme Vade Süresi (Gün)</label>
                  <input
                    type="number"
                    value={newSupplierForm.paymentTermDays}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, paymentTermDays: parseInt(e.target.value) || 30 })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Banka IBAN Numarası</label>
                <input
                  type="text"
                  placeholder="Örn: TR33 0006 2000 0000 1234 5678 90"
                  value={newSupplierForm.iban}
                  onChange={(e) => setNewSupplierForm({ ...newSupplierForm, iban: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Firma Resmi Adresi</label>
                <textarea
                  rows={2}
                  placeholder="Firma resmi adresi..."
                  value={newSupplierForm.address}
                  onChange={(e) => setNewSupplierForm({ ...newSupplierForm, address: e.target.value })}
                  className={`w-full rounded-xl p-3 border font-semibold ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Özel Notlar & Şartlar</label>
                <textarea
                  rows={2}
                  placeholder="Tedarikçi özel sipariş notları veya şartları..."
                  value={newSupplierForm.notes}
                  onChange={(e) => setNewSupplierForm({ ...newSupplierForm, notes: e.target.value })}
                  className={`w-full rounded-xl p-3 border font-semibold ${inputBg}`}
                />
              </div>

              <div className={`pt-4 border-t flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setShowAddSupplierModal(false)}
                  className="px-4 py-2 rounded-xl border text-slate-400 hover:text-slate-200 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 text-white font-extrabold shadow-md flex items-center gap-1.5"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Tedarikçi Kartını Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: TEDARİKÇİ FİRMA KARTINI DÜZENLE */}
      {editingSupplier && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-2xl overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>{editingSupplier.supplierCode} — Tedarikçi Kartını Düzenle</h3>
                  <p className={`text-xs ${textSub}`}>{editingSupplier.companyName}</p>
                </div>
              </div>

              <button onClick={() => setEditingSupplier(null)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSupplierSubmit} className="p-6 space-y-4 text-xs font-semibold max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Firma Resmi Ünvanı *</label>
                  <input
                    type="text"
                    required
                    value={editingSupplier.companyName}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, companyName: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Tedarikçi Kategorisi *</label>
                  <select
                    value={editingSupplier.category}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, category: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2.5 border font-bold ${inputBg}`}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        📦 {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Vergi Dairesi</label>
                  <input
                    type="text"
                    value={editingSupplier.taxOffice}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, taxOffice: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Vergi Numarası / VKN</label>
                  <input
                    type="text"
                    value={editingSupplier.taxNumber}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, taxNumber: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Firma İletişim Kişisi (Yetkili)</label>
                  <input
                    type="text"
                    value={editingSupplier.contactPerson}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, contactPerson: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>İletişim Telefonu</label>
                  <input
                    type="text"
                    value={editingSupplier.phone || ''}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, phone: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>E-Posta Adresi</label>
                  <input
                    type="email"
                    value={editingSupplier.email || ''}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, email: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Ödeme Vade Süresi (Gün)</label>
                  <input
                    type="number"
                    value={editingSupplier.paymentTermDays || 30}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, paymentTermDays: parseInt(e.target.value) || 30 })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Firma Aktiflik Durumu *</label>
                  <select
                    value={editingSupplier.isActive !== false ? 'ACTIVE' : 'PASSIVE'}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, isActive: e.target.value === 'ACTIVE' })}
                    className={`w-full rounded-xl px-3 py-2.5 border font-extrabold ${inputBg}`}
                  >
                    <option value="ACTIVE">✅ Aktif Tedarikçi (Sipariş & İhale Açılabilir)</option>
                    <option value="PASSIVE">🔴 Pasif Tedarikçi (Sistemde Pasife Alınmış)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Banka IBAN Numarası</label>
                <input
                  type="text"
                  value={editingSupplier.iban || ''}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, iban: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Firma Resmi Adresi</label>
                <textarea
                  rows={2}
                  value={editingSupplier.address || ''}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, address: e.target.value })}
                  className={`w-full rounded-xl p-3 border font-semibold ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Özel Notlar & Şartlar</label>
                <textarea
                  rows={2}
                  value={editingSupplier.notes || ''}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, notes: e.target.value })}
                  className={`w-full rounded-xl p-3 border font-semibold ${inputBg}`}
                />
              </div>

              <div className={`pt-4 border-t flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setEditingSupplier(null)}
                  className="px-4 py-2 rounded-xl border text-slate-400 hover:text-slate-200 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Güncellemeyi Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: CARİ EKSTRE TRANSAKTİON EKLE (ÖDEME VEYA FATURA BORCU) */}
      {showAddLedgerModal && selectedDetailSupplier && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
                  ledgerModalType === 'PAYMENT'
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                }`}>
                  {ledgerModalType === 'PAYMENT' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>
                    {ledgerModalType === 'PAYMENT' ? '💸 Yeni Ödeme / Dekont İşle' : '📄 Fatura Borcu İşle'}
                  </h3>
                  <p className={`text-xs ${textSub}`}>{selectedDetailSupplier.companyName}</p>
                </div>
              </div>

              <button onClick={() => setShowAddLedgerModal(false)} className="p-2 rounded-xl border hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddLedgerSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>İşlem Tarihi</label>
                <input
                  type="date"
                  required
                  value={ledgerForm.date}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, date: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Belge / Dekont / Fatura No *</label>
                <input
                  type="text"
                  required
                  placeholder={ledgerModalType === 'PAYMENT' ? 'Örn: DEK-2026-991' : 'Örn: FT-2026-8812'}
                  value={ledgerForm.documentNo}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, documentNo: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>İşlem Tutarı (TL) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Örn: 50000"
                  value={ledgerForm.amount || ''}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, amount: parseFloat(e.target.value) || 0 })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-black text-sm ${
                    ledgerModalType === 'PAYMENT' ? 'text-emerald-400' : 'text-rose-400'
                  } ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>İşlem Açıklaması & Notlar</label>
                <input
                  type="text"
                  placeholder={ledgerModalType === 'PAYMENT' ? 'Örn: Garanti Bankası Havalesi ile Ödeme' : 'Örn: C35 Beton İrsaliye Faturası'}
                  value={ledgerForm.description}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, description: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border font-semibold ${inputBg}`}
                />
              </div>

              <div className={`pt-4 border-t flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setShowAddLedgerModal(false)}
                  className="px-4 py-2 rounded-xl border text-slate-400 hover:text-slate-200 font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2.5 rounded-xl font-extrabold text-white shadow-md flex items-center gap-1.5 ${
                    ledgerModalType === 'PAYMENT' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  <span>{ledgerModalType === 'PAYMENT' ? 'Ödemeyi İşle' : 'Faturayı İşle'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
