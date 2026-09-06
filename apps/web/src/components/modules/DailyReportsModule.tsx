'use client';

import React from 'react';
import {
  FileSpreadsheet,
  Printer,
  Filter,
  X,
  FileText,
  Building2,
  Calendar,
  Sun,
  Users,
  Edit,
  Trash2,
  RotateCcw,
  Plus,
} from 'lucide-react';
import { formatDateTimeTR } from '../../utils/exportUtils';
import { CustomRole, hasPermission } from '../../types/rbac';

interface DailyReportsModuleProps {
  currentUser?: any;
  currentUserRole?: string;
  customRoles?: CustomRole[];
  reports?: any[];
  filteredDailyReports?: any[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  dailySearchQuery?: string;
  setDailySearchQuery?: (q: string) => void;
  dailyStatusFilter?: string;
  setDailyStatusFilter?: (f: any) => void;
  handleExportDailyReportsCSV?: () => void;
  handleExportDailyReportsPDF?: () => void;
  setShowAddDailyModal?: (show: boolean) => void;
  onOpenAddModal?: () => void;
  setEditingDailyReport?: (report: any) => void;
  setShowEditDailyModal?: (show: boolean) => void;
  handleSoftDeleteDailyReport?: (report: any) => void;
  handleRestoreDailyReport?: (report: any) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
}

export const DailyReportsModule: React.FC<DailyReportsModuleProps> = ({
  currentUser,
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  reports = [],
  filteredDailyReports = [],
  selectedProjectId = 'ALL',
  activeSelectedProjectName = 'Tüm Projeler',
  dailySearchQuery = '',
  setDailySearchQuery = () => {},
  dailyStatusFilter = 'ACTIVE',
  setDailyStatusFilter = () => {},
  handleExportDailyReportsCSV = () => {},
  handleExportDailyReportsPDF = () => {},
  setShowAddDailyModal,
  onOpenAddModal,
  setEditingDailyReport = () => {},
  setShowEditDailyModal = () => {},
  handleSoftDeleteDailyReport = () => {},
  handleRestoreDailyReport = () => {},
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

  const activeStatusFilter = dailyStatusFilter || internalStatusFilter;
  const activeSearchQuery = dailySearchQuery || internalSearchQuery;

  const handleStatusChange = (val: string) => {
    setInternalStatusFilter(val);
    if (setDailyStatusFilter) setDailyStatusFilter(val);
  };

  const handleSearchChange = (val: string) => {
    setInternalSearchQuery(val);
    if (setDailySearchQuery) setDailySearchQuery(val);
  };

  const displayReports = React.useMemo(() => {
    return filteredDailyReports.filter((r) => {
      // 1. Search Query Filter
      if (activeSearchQuery && activeSearchQuery.trim() !== '') {
        const q = activeSearchQuery.toLowerCase().trim();
        const reporterStr = (r.preparedByName || r.preparedBy || r.requestedBy || r.reporterName || r.authorName || r.createdByName || (currentUser?.fullName ? `${currentUser.fullName} (Saha Şefi)` : 'Hakan Emre Çavuş (Saha Şefi)')).toLowerCase();
        const prepMatch = reporterStr.includes(q);
        const descMatch = (r.description || r.summaryWork || '').toLowerCase().includes(q);
        const noteMatch = (r.issues || r.notes || '').toLowerCase().includes(q);
        const projectMatch = (r.projectName || '').toLowerCase().includes(q);
        const weatherMatch = (r.weather || '').toLowerCase().includes(q);
        if (!prepMatch && !descMatch && !noteMatch && !projectMatch && !weatherMatch) return false;
      }
      // 2. Status Filter
      if (activeStatusFilter === 'ACTIVE') return !r.isCancelled;
      if (activeStatusFilter === 'CANCELLED') return r.isCancelled;
      return true; // 'ALL'
    });
  }, [filteredDailyReports, activeStatusFilter, activeSearchQuery]);

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg ${textTitle}`}>
            Şantiye Günlük Raporları {selectedProjectId !== 'ALL' && `(${activeSelectedProjectName})`}
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Saha şantiye şefleri ve mimarlar tarafından her gün girilen hava durumu, çalışan sayısı, imalat özetleri ve saha notları.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(Boolean(setShowAddDailyModal) || Boolean(onOpenAddModal)) && hasPermission(currentUserRole || '', 'daily:create', customRoles) && (
            <button
              onClick={() => {
                setEditingDailyReport(null);
                if (setShowAddDailyModal) setShowAddDailyModal(true);
                if (onOpenAddModal) onOpenAddModal();
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Günlük Rapor Ekle</span>
            </button>
          )}

          <button
            onClick={handleExportDailyReportsCSV}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
            }`}
            title="Günlük raporları Excel (CSV) olarak indir"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>

          <button
            onClick={handleExportDailyReportsPDF}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
            }`}
            title="Günlük raporları PDF / Yazıcı çıktısı al"
          >
            <Printer className="w-4 h-4" />
          </button>

          <span className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ${
            isDarkMode ? 'bg-slate-800/80 border-slate-700/80 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}>
            Toplam {displayReports.length} Rapor Kaydı
          </span>
        </div>
      </div>

      <div className={`p-4 border-b flex items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full max-w-md">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Rapor hazırlayan, imalat özeti veya saha notları ile canlı ara..."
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
            <option value="ACTIVE">🟢 Aktif Raporlar</option>
            <option value="CANCELLED">🔴 İptal Edilenler</option>
            <option value="ALL">🌐 Tüm Raporlar</option>
          </select>

          <div className="text-xs font-bold text-slate-500 shrink-0">
            <span>{displayReports.length} Rapor Listeleniyor</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayReports.length === 0 ? (
            <div className={`col-span-2 p-12 text-center rounded-3xl border ${cardBg}`}>
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className={`font-bold text-sm ${textTitle}`}>Seçili Filtrelere Uygun Günlük Rapor Bulunamadı</p>
            </div>
          ) : (
            displayReports.map((report) => (
              <div
                key={report.id}
                className={`p-6 rounded-3xl border flex flex-col justify-between space-y-4 relative ${cardBg} ${
                  report.isCancelled ? 'opacity-60 bg-rose-500/5' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="text-xs font-bold text-[#f06e5b] flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{report.projectName}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 text-xs text-slate-400 font-semibold">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDateTimeTR(report.reportDate)}</span>
                      </span>

                      {report.isCancelled ? (
                        <span className="bg-rose-500/10 text-rose-400 text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-rose-500/20">
                          İptal Edildi
                        </span>
                      ) : (
                        <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-emerald-500/20">
                          Yayınlandı
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className={`font-bold text-sm mb-1 ${textTitle}`}>
                    Raporlayan: {report.preparedByName || report.requestedBy || report.authorName || report.createdByName || (currentUser?.fullName ? `${currentUser.fullName} (Saha Şefi)` : 'Hakan Emre Çavuş (Saha Şefi)')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-400 mb-3">
                    <span className="flex items-center gap-1">
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <span>Hava: {report.weather}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Çalışan: {report.workerCount} Kişi</span>
                    </span>
                    {report.workerDetails && (
                      <span className="text-[11px] text-slate-400 font-semibold italic">
                        ({report.workerDetails})
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className={`p-3 rounded-2xl border ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="text-[11px] font-extrabold text-[#f06e5b] uppercase mb-1">Günün İmalat Özetleri:</div>
                      <p className={`leading-relaxed ${textSub}`}>{report.description || report.summaryWork || 'Saha imalat detayı girilmemiş.'}</p>
                    </div>

                    {(report.issues || report.notes) && (
                      <div className={`p-3 rounded-2xl border ${isDarkMode ? 'bg-slate-900/20 border-slate-800/50' : 'bg-slate-50/80 border-slate-200'}`}>
                        <div className={`text-[11px] font-extrabold uppercase mb-1 ${textSub}`}>Saha Notları & Olaylar:</div>
                        <p className={`leading-relaxed italic ${textSub}`}>{report.issues || report.notes}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className={`pt-3 border-t flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <span className={`text-[11px] font-mono ${textSub}`}>ID: #{report.id.slice(-6)}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingDailyReport(report);
                        setShowEditDailyModal(true);
                      }}
                      className={`p-1.5 rounded-xl transition-colors ${isDarkMode ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}
                      title="Düzenle"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    {report.isCancelled ? (
                      <button
                        onClick={() => handleRestoreDailyReport(report)}
                        className="p-1.5 rounded-xl text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                        title="Geri Yükle"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleSoftDeleteDailyReport(report)}
                        className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
                        title="İptal Et"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
