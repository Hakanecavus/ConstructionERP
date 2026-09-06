'use client';

import React from 'react';
import {
  FileSpreadsheet,
  Printer,
  Filter,
  X,
  Users,
  Building2,
  Phone,
  DollarSign,
  Edit,
  Trash2,
  RotateCcw,
  Calendar,
  Plus,
} from 'lucide-react';

interface PersonnelModuleProps {
  personnel?: any[];
  filteredPersonnel?: any[];
  projects?: any[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  personnelSearchQuery?: string;
  setPersonnelSearchQuery?: (q: string) => void;
  personnelStatusFilter?: string;
  setPersonnelStatusFilter?: (f: any) => void;
  selectedMonth?: string;
  setSelectedMonth?: (m: string) => void;
  handleExportPersonnelCSV?: () => void;
  handleExportPersonnelPDF?: () => void;
  setShowAddPersonnelModal?: (show: boolean) => void;
  onOpenAddModal?: () => void;
  setEditingWorker?: (worker: any) => void;
  setShowEditPersonnelModal?: (show: boolean) => void;
  setSelectedWorkerForAttendance?: (worker: any) => void;
  setShowEditAttendanceModal?: (show: boolean) => void;
  handleSoftDeleteWorker?: (worker: any) => void;
  handleRestoreWorker?: (worker: any) => void;
  calculateWorkerMonthlyEarnings?: (worker: any, month: string) => any;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
}

export const PersonnelModule: React.FC<PersonnelModuleProps> = ({
  personnel = [],
  filteredPersonnel = [],
  projects = [],
  selectedProjectId = 'ALL',
  activeSelectedProjectName,
  personnelSearchQuery = '',
  setPersonnelSearchQuery = () => {},
  personnelStatusFilter = 'ACTIVE',
  setPersonnelStatusFilter = () => {},
  selectedMonth = '2026-09',
  setSelectedMonth = () => {},
  handleExportPersonnelCSV = () => {},
  handleExportPersonnelPDF = () => {},
  setShowAddPersonnelModal,
  onOpenAddModal,
  setEditingWorker = () => {},
  setShowEditPersonnelModal = () => {},
  setSelectedWorkerForAttendance = () => {},
  setShowEditAttendanceModal = () => {},
  handleSoftDeleteWorker = () => {},
  handleRestoreWorker = () => {},
  calculateWorkerMonthlyEarnings = () => ({ totalDays: 0, totalHours: 0, earnings: 0 }),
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

  const activeStatusFilter = personnelStatusFilter || internalStatusFilter;
  const activeSearchQuery = personnelSearchQuery || internalSearchQuery;

  const handleStatusChange = (val: string) => {
    setInternalStatusFilter(val);
    if (setPersonnelStatusFilter) setPersonnelStatusFilter(val);
  };

  const handleSearchChange = (val: string) => {
    setInternalSearchQuery(val);
    if (setPersonnelSearchQuery) setPersonnelSearchQuery(val);
  };

  const displayPersonnel = React.useMemo(() => {
    const base = filteredPersonnel.length > 0 ? filteredPersonnel : personnel;
    return base.filter((p) => {
      // 1. Search Query Filter
      if (activeSearchQuery && activeSearchQuery.trim() !== '') {
        const q = activeSearchQuery.toLowerCase();
        const nameMatch = (p.fullName || '').toLowerCase().includes(q);
        const tradeMatch = (p.trade || '').toLowerCase().includes(q);
        const phoneMatch = (p.phone || '').toLowerCase().includes(q);
        if (!nameMatch && !tradeMatch && !phoneMatch) return false;
      }
      // 2. Status Filter
      if (activeStatusFilter === 'ACTIVE') return !p.isCancelled;
      if (activeStatusFilter === 'CANCELLED') return p.isCancelled;
      return true; // 'ALL'
    });
  }, [filteredPersonnel, personnel, activeStatusFilter, activeSearchQuery]);

  const getLogsForMonth = (attendanceLogs: any, monthStr: string): Record<number, any> => {
    if (!attendanceLogs) return {};
    if (attendanceLogs[monthStr]) return attendanceLogs[monthStr];
    if (attendanceLogs[1] || attendanceLogs['1']) {
      return monthStr === '2026-09' ? attendanceLogs : {};
    }
    return {};
  };

  const calculateStats = (worker: any, monthStr: string) => {
    const logs = getLogsForMonth(worker.attendanceLogs, monthStr);
    const [yearStr, mStr] = (monthStr || '2026-09').split('-');
    const year = parseInt(yearStr, 10) || 2026;
    const month = parseInt(mStr, 10) || 9;
    const daysInMonth = new Date(year, month, 0).getDate();
    const dailyRate = worker.dailyRate || 1800;

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();

    let targetMaxDay = daysInMonth;
    if (year > currentYear || (year === currentYear && month > currentMonth)) {
      targetMaxDay = 0;
    } else if (year === currentYear && month === currentMonth) {
      targetMaxDay = currentDay;
    } else {
      targetMaxDay = daysInMonth;
    }

    let totalWorkedDays = 0;
    let totalWorkedHours = 0;
    let totalOvertimeHours = 0;
    let loggedDaysCount = 0;
    let missingDays = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const log = logs[day];
      if (log && log.status) {
        loggedDaysCount += 1;
        if (log.status === 'FULL_DAY') {
          totalWorkedDays += 1;
          totalWorkedHours += 8;
        } else if (log.status === 'HALF_DAY') {
          totalWorkedDays += 0.5;
          totalWorkedHours += 4;
        } else if (log.status === 'OVERTIME') {
          totalWorkedDays += 1;
          totalWorkedHours += 8;
          const match = (log.notes || '').match(/(\d+)/);
          const ot = match ? parseInt(match[1], 10) : 2;
          totalOvertimeHours += ot;
          totalWorkedHours += ot;
        }
      } else if (day <= targetMaxDay) {
        missingDays += 1;
      }
    }

    const earnings = totalWorkedDays * dailyRate + totalOvertimeHours * (dailyRate / 8) * 1.5;

    return {
      totalWorkedDays,
      totalWorkedHours,
      totalOvertimeHours,
      loggedDaysCount,
      missingDays,
      earnings,
    };
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg ${textTitle}`}>
            Saha Personelleri & Aylık Puantaj {selectedProjectId !== 'ALL' && `(${activeSelectedProjectName})`}
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Saha ustaları, işçiler ve mühendis kadrosu. Günlük çalışma puantajları, mesai ve aylık net hakediş hesapları.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(Boolean(setShowAddPersonnelModal) || Boolean(onOpenAddModal)) && (
            <button
              onClick={() => {
                if (setShowAddPersonnelModal) setShowAddPersonnelModal(true);
                if (onOpenAddModal) onOpenAddModal();
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Personel Ekle</span>
            </button>
          )}

          <button
            onClick={handleExportPersonnelCSV}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
            }`}
            title="Personel ve puantaj listesini Excel (CSV) olarak indir"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>

          <button
            onClick={handleExportPersonnelPDF}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
            }`}
            title="Personel bordro icmalini PDF / Yazıcı çıktısı al"
          >
            <Printer className="w-4 h-4" />
          </button>
          
          <span className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ml-2 ${
            isDarkMode ? 'bg-slate-800/80 border-slate-700/80 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}>
            {displayPersonnel.length} Kayıt
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800/40">
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder="Personel ara (Ad, Branş, Tel)..."
            value={activeSearchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className={`w-full text-xs rounded-xl px-3.5 py-2 pl-3 border focus:outline-none ${inputBg}`}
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
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400">Puantaj Ayı:</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className={`text-xs font-bold rounded-xl px-3 py-1.5 border focus:outline-none ${inputBg}`}
            />
          </div>

          <select
            value={activeStatusFilter}
            onChange={(e: any) => handleStatusChange(e.target.value)}
            className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
          >
            <option value="ACTIVE">🟢 Aktif Personeller</option>
            <option value="CANCELLED">🔴 İptal Edilenler</option>
            <option value="ALL">🌐 Tüm Personeller</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-500 bg-slate-50'}`}>
              <th className="p-4">Personel Ad Soyad</th>
              <th className="p-4">Branş / Görev</th>
              <th className="p-4">Şantiye</th>
              <th className="p-4">İletişim</th>
              <th className="p-4">Yevmiye Tutarı</th>
              <th className="p-4 text-center">AYLIK PUANTAJ ÖZETİ & HAK EDİŞ</th>
              <th className="p-4">Durum</th>
              <th className="p-4 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800/60' : 'divide-slate-200/80'}`}>
            {displayPersonnel.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-400 font-medium">
                  Seçili filtre kriterlerine uygun personel kaydı bulunamadı.
                </td>
              </tr>
            ) : (
              displayPersonnel.map((worker) => {
                const stats = calculateStats(worker, selectedMonth);
                return (
                  <tr
                    key={worker.id}
                    className={`transition-colors ${
                      worker.isCancelled
                        ? 'bg-rose-500/5 opacity-60'
                        : isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className={`p-4 font-bold ${textTitle}`}>
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full font-black flex items-center justify-center text-xs shrink-0 border ${
                          isDarkMode ? 'bg-slate-800 border-slate-700 text-[#f06e5b]' : 'bg-rose-50 border-rose-200 text-[#f06e5b]'
                        }`}>
                          {worker.fullName.substring(0, 2).toUpperCase()}
                        </div>
                        <span>{worker.fullName}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div>
                        <div className={`font-bold text-xs ${textTitle}`}>{worker.trade}</div>
                        <div className="text-[11px] font-medium text-slate-400 mt-0.5">{worker.duty || worker.trade || 'Saha Görevlisi'}</div>
                      </div>
                    </td>
                    <td className={`p-4 font-semibold ${textSub}`}>
                      <div className="flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-[#f06e5b]" />
                        <span>
                          {worker.projectName && worker.projectName !== 'Şantiye'
                            ? worker.projectName
                            : (projects && projects.find((p) => p.id === worker.projectId)?.name) ||
                              (projects && projects[0]?.name) ||
                              'Çavuş İnşaat Şantiyesi (1. Etap)'}
                        </span>
                      </div>
                    </td>
                    <td className={`p-4 font-mono ${textSub}`}>
                      <div className="flex items-center gap-1 text-[11px]">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{worker.phone}</span>
                      </div>
                    </td>
                    <td className={`p-4 font-extrabold font-mono ${textTitle}`}>
                      {worker.dailyRate.toLocaleString('tr-TR')} ₺/gün
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className={`font-bold text-xs ${textTitle}`}>
                          {stats.totalWorkedDays} Gün ({stats.totalWorkedHours} Sa)
                        </div>
                        {stats.missingDays > 0 ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-extrabold flex items-center gap-1">
                            ⚠️ {stats.missingDays} Gün Giriş Yapılmadı
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold flex items-center gap-1">
                            💬 Eksik Veri Yok (Puantaj Tam)
                          </span>
                        )}
                        <div className="font-black text-xs text-emerald-400 font-mono mt-0.5">
                          ₺{stats.earnings.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {worker.isCancelled ? (
                        <span className={badgeRose}>İptal</span>
                      ) : (
                        <span className={badgeGreen}>Aktif</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setSelectedWorkerForAttendance(worker);
                            setShowEditAttendanceModal(true);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-[11px] flex items-center gap-1 border border-slate-700 transition-colors"
                          title="Puantaj Gir / Güncelle"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Puantaj</span>
                        </button>

                        <button
                          onClick={() => {
                            setEditingWorker(worker);
                            setShowEditPersonnelModal(true);
                          }}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          title="Düzenle"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {worker.isCancelled ? (
                          <button
                            onClick={() => handleRestoreWorker(worker)}
                            className="p-1.5 rounded-xl text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                            title="Geri Yükle"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSoftDeleteWorker(worker)}
                            className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title="İptal Et"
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
    </div>
  );
};
