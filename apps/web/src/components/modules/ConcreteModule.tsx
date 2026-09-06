'use client';

import React from 'react';
import {
  FileSpreadsheet,
  Printer,
  Filter,
  X,
  Truck,
  Building2,
  Calendar,
  Edit,
  Trash2,
  RotateCcw,
  Plus,
} from 'lucide-react';
import { formatDateTimeTR } from '../../utils/exportUtils';

interface ConcreteModuleProps {
  slips?: any[];
  filteredConcreteSlips?: any[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  concreteSearchQuery?: string;
  setConcreteSearchQuery?: (q: string) => void;
  concreteStatusFilter?: string;
  setConcreteStatusFilter?: (f: any) => void;
  handleExportConcreteSlipsCSV?: () => void;
  handleExportConcreteSlipsPDF?: () => void;
  setShowAddConcreteModal?: (show: boolean) => void;
  onOpenAddModal?: () => void;
  setEditingConcreteSlip?: (slip: any) => void;
  setShowEditConcreteModal?: (show: boolean) => void;
  handleSoftDeleteConcrete?: (slip: any) => void;
  handleRestoreConcrete?: (slip: any) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
}

export const ConcreteModule: React.FC<ConcreteModuleProps> = ({
  slips = [],
  filteredConcreteSlips = [],
  selectedProjectId = 'ALL',
  activeSelectedProjectName,
  concreteSearchQuery,
  setConcreteSearchQuery,
  concreteStatusFilter,
  setConcreteStatusFilter,
  handleExportConcreteSlipsCSV = () => {},
  handleExportConcreteSlipsPDF = () => {},
  setShowAddConcreteModal,
  onOpenAddModal,
  setEditingConcreteSlip = () => {},
  setShowEditConcreteModal = () => {},
  handleSoftDeleteConcrete = () => {},
  handleRestoreConcrete = () => {},
  isDarkMode = false,
  cardBg = 'bg-white border-slate-200',
  textTitle = 'text-slate-900',
  textSub = 'text-slate-600',
  inputBg = 'bg-slate-50 border-slate-300',
  badgeCoral = '',
  badgeGreen = '',
  badgeRose = '',
}) => {
  const [internalStatusFilter, setInternalStatusFilter] = React.useState('ACTIVE');
  const [internalSearchQuery, setInternalSearchQuery] = React.useState('');

  const activeStatusFilter = concreteStatusFilter !== undefined ? concreteStatusFilter : internalStatusFilter;
  const activeSearchQuery = concreteSearchQuery !== undefined ? concreteSearchQuery : internalSearchQuery;

  const handleStatusChange = (val: string) => {
    setInternalStatusFilter(val);
    if (setConcreteStatusFilter) setConcreteStatusFilter(val);
  };

  const handleSearchChange = (val: string) => {
    setInternalSearchQuery(val);
    if (setConcreteSearchQuery) setConcreteSearchQuery(val);
  };

  const displaySlips = React.useMemo(() => {
    const baseSource = Array.isArray(filteredConcreteSlips) ? filteredConcreteSlips : (slips || []);
    return baseSource.filter((slip) => {
      // 1. Search filter
      if (activeSearchQuery && activeSearchQuery.trim() !== '') {
        const q = activeSearchQuery.toLowerCase();
        const match =
          (slip.slipNumber || '').toLowerCase().includes(q) ||
          (slip.supplierName || '').toLowerCase().includes(q) ||
          (slip.concreteClass || '').toLowerCase().includes(q) ||
          (slip.elementName || '').toLowerCase().includes(q) ||
          (slip.mixerPlate || '').toLowerCase().includes(q) ||
          (slip.pumpPlate || '').toLowerCase().includes(q) ||
          (slip.projectName || '').toLowerCase().includes(q);
        if (!match) return false;
      }

      // 2. Status filter
      const isCanc = Boolean(slip.isCancelled || slip.status === 'CANCELLED' || slip.status === 'İptal Edildi');
      if (activeStatusFilter === 'ACTIVE') return !isCanc;
      if (activeStatusFilter === 'CANCELLED') return isCanc;
      return true; // 'ALL'
    });
  }, [filteredConcreteSlips, slips, activeStatusFilter, activeSearchQuery]);

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg ${textTitle}`}>
            Beton Fişi Kayıtları {selectedProjectId !== 'ALL' && `(${activeSelectedProjectName})`}
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Seçili şantiyede mikser/pompa ile teslim alınan beton irsaliyeleri.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(Boolean(setShowAddConcreteModal) || Boolean(onOpenAddModal)) && (
            <button
              onClick={() => {
                if (setShowAddConcreteModal) setShowAddConcreteModal(true);
                if (onOpenAddModal) onOpenAddModal();
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Beton Fişi Ekle</span>
            </button>
          )}

          <button
            onClick={handleExportConcreteSlipsCSV}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
            }`}
            title="Beton fişlerini Excel (CSV) dosyası olarak indir"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>

          <button
            onClick={handleExportConcreteSlipsPDF}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
            }`}
            title="Beton fişleri icmal listesini PDF / Yazıcı çıktısı al"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className={`p-4 border-b flex items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full max-w-md">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Fiş no, santral, beton sınıfı, eleman, plaka ile canlı ara..."
            value={activeSearchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
          />
          {activeSearchQuery && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={activeStatusFilter}
            onChange={(e: any) => handleStatusChange(e.target.value)}
            className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
          >
            <option value="ACTIVE">🟢 Aktif Fişler (Teslim Alınanlar)</option>
            <option value="CANCELLED">🔴 İptal Edilen Fişler</option>
            <option value="ALL">🌐 Tüm Kayıtlar</option>
          </select>

          <div className="text-xs font-bold text-slate-500 shrink-0">
            <span>{displaySlips.length} Fiş Listeleniyor</span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-500 bg-slate-50'}`}>
              <th className="p-4">Şantiye Adı</th>
              <th className="p-4">Fiş / İrsaliye No</th>
              <th className="p-4">Beton Döküm Tarihi & Saati</th>
              <th className="p-4">Beton Santrali</th>
              <th className="p-4">Beton Sınıfı & Slump</th>
              <th className="p-4">Metraj (m³)</th>
              <th className="p-4">Döküm Yeri (Eleman)</th>
              <th className="p-4">Plakalar</th>
              <th className="p-4">Durum</th>
              <th className="p-4 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
            {displaySlips.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-8 text-center text-slate-400 font-medium">
                  Seçili filtre kriterlerine uygun beton fişi bulunamadı.
                </td>
              </tr>
            ) : (
              displaySlips.map((slip) => (
                <tr
                  key={slip.id}
                  className={`transition-colors ${
                    slip.isCancelled
                      ? 'bg-rose-500/5 opacity-60'
                      : isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className={`p-4 font-bold ${textTitle}`}>
                    <div className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#f06e5b]" />
                      <span>{slip.projectName}</span>
                    </div>
                  </td>
                  <td className="p-4 font-extrabold text-[#f06e5b] font-mono">{slip.slipNumber}</td>
                  <td className={`p-4 font-semibold ${textSub}`}>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDateTimeTR(slip.pourDate)}</span>
                    </div>
                  </td>
                  <td className={`p-4 font-semibold ${textTitle}`}>{slip.supplierName}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-500/10 text-amber-500 border border-amber-500/30">
                      {slip.concreteClass} - {slip.slump || 'S4'}
                    </span>
                  </td>
                  <td className={`p-4 font-black text-sm ${textTitle}`}>{slip.volume} m³</td>
                  <td className={`p-4 font-semibold ${textSub}`}>{slip.elementName}</td>
                  <td className={`p-4 text-[11px] font-mono ${textSub}`}>
                    <div>M: <span className={`font-bold ${textTitle}`}>{slip.mixerPlate}</span></div>
                    {slip.pumpPlate && (
                      <div>P: <span className={`font-bold ${textTitle}`}>{slip.pumpPlate}</span></div>
                    )}
                  </td>
                  <td className="p-4">
                    {slip.isCancelled ? (
                      <span className={badgeRose}>İptal Edildi</span>
                    ) : (
                      <span className={badgeGreen}>Teslim Alındı</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setEditingConcreteSlip(slip);
                          setShowEditConcreteModal(true);
                        }}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Düzenle"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      {slip.isCancelled ? (
                        <button
                          onClick={() => handleRestoreConcrete(slip)}
                          className="p-1.5 rounded-xl text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                          title="Geri Yükle"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSoftDeleteConcrete(slip)}
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
                          title="İptal Et"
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
    </div>
  );
};
