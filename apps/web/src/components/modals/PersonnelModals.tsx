'use client';

import React, { useState, useEffect } from 'react';
import { Users, X, Calendar, CheckCircle2, Clock, DollarSign, Save, ChevronLeft, ChevronRight } from 'lucide-react';
import { calculateWorkedHours } from '../../utils/dateUtils';

interface PersonnelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  personnelData: any;
  setPersonnelData: (data: any) => void;
  projects: any[];
  isDarkMode: boolean;
  cardBg: string;
  textTitle: string;
  textSub: string;
  inputBg: string;
  title?: string;
  isEditing?: boolean;
}

const TRADE_OPTIONS = [
  'Kalıpçı Ustası',
  'Demirci Ustası',
  'Betoncu Formen',
  'Elektrikçi Ustası',
  'Tesisatçı Ustası',
  'Kule Vinç Operatörü',
  'İskele Kurulum Ekibi',
  'Mimar / Mühendis',
  'Saha Şefi',
  'Düz İşçi / Vasıfsız',
];

export const AddPersonnelModal: React.FC<PersonnelModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  personnelData,
  setPersonnelData,
  projects,
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
  title = 'Yeni Personel Tanımla',
  isEditing = false,
}) => {
  useEffect(() => {
    if (isOpen && !isEditing) {
      setPersonnelData((prev: any) => ({
        ...prev,
        fullName: '',
        phone: '',
      }));
    }
  }, [isOpen, isEditing]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-rose-600 text-white flex items-center justify-center shadow-md">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-extrabold text-base ${textTitle}`}>{title}</h3>
              <p className={`text-xs ${textSub}`}>
                {isEditing ? 'Mevcut personel bilgilerini güncelleyin.' : 'Saha veya ofis personeli ekleyin.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className={`block mb-1 font-bold ${textSub}`}>Ad Soyad</label>
            <input
              type="text"
              required
              placeholder="Örn: Ahmet Yılmaz"
              value={personnelData.fullName || ''}
              onChange={(e) => setPersonnelData({ ...personnelData, fullName: e.target.value })}
              className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block mb-1 font-bold ${textSub}`}>Branş / Görev (Dropdown)</label>
              <select
                value={personnelData.trade || TRADE_OPTIONS[0]}
                onChange={(e) => setPersonnelData({ ...personnelData, trade: e.target.value, duty: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border font-bold focus:outline-none ${inputBg}`}
              >
                {TRADE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block mb-1 font-bold ${textSub}`}>Şantiye</label>
              <select
                value={personnelData.projectId || projects[0]?.id || ''}
                onChange={(e) => {
                  const proj = projects.find((p) => p.id === e.target.value);
                  setPersonnelData({
                    ...personnelData,
                    projectId: e.target.value,
                    projectName: proj?.name || 'Maslak Towers Projesi',
                  });
                }}
                className={`w-full rounded-xl px-3.5 py-2.5 border font-bold focus:outline-none ${inputBg}`}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block mb-1 font-bold ${textSub}`}>Günlük Yevmiye (₺)</label>
              <input
                type="number"
                required
                placeholder="1800"
                value={personnelData.dailyRate || ''}
                onChange={(e) => setPersonnelData({ ...personnelData, dailyRate: parseFloat(e.target.value) || 0 })}
                className={`w-full rounded-xl px-3.5 py-2.5 border font-mono font-bold focus:outline-none ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block mb-1 font-bold ${textSub}`}>Telefon No</label>
              <input
                type="text"
                placeholder="0532 000 00 00"
                value={personnelData.phone || ''}
                onChange={(e) => setPersonnelData({ ...personnelData, phone: e.target.value })}
                className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-2 font-bold">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
              }`}
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl shadow-md shadow-purple-500/20"
            >
              Personeli Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
interface EditAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  worker?: any;
  selectedMonth?: string;
  onSaveAttendance?: (workerId: string, attendanceLogs: any, dailyRate?: number) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
}

const getLogsForMonth = (attendanceLogs: any, monthStr: string): Record<number, any> => {
  if (!attendanceLogs) return {};
  if (attendanceLogs[monthStr]) return attendanceLogs[monthStr];
  if (attendanceLogs[1] || attendanceLogs['1']) {
    return monthStr === '2026-09' ? attendanceLogs : {};
  }
  return {};
};

export const EditAttendanceModal: React.FC<EditAttendanceModalProps> = ({
  isOpen,
  onClose,
  worker,
  selectedMonth = '2026-09',
  onSaveAttendance,
  isDarkMode,
  cardBg,
  textTitle,
  textSub,
  inputBg,
}) => {
  const [activeMonth, setActiveMonth] = useState<string>(selectedMonth);
  const [savedLogs, setSavedLogs] = useState<Record<number, any>>({});
  const [dailyRate, setDailyRate] = useState<number>(0);
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDate());
  const [draftLog, setDraftLog] = useState<any>({ status: '', checkIn: '08:00', checkOut: '17:00', notes: '' });
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    { type: 'SWITCH_DAY'; targetDay: number } | { type: 'CLOSE' } | { type: 'CHANGE_MONTH'; direction: 'prev' | 'next' } | null
  >(null);

  useEffect(() => {
    if (isOpen && worker) {
      const initialMonth = selectedMonth || '2026-09';
      setActiveMonth(initialMonth);
      const monthLogs = getLogsForMonth(worker.attendanceLogs, initialMonth);
      setSavedLogs(monthLogs);
      setDailyRate(worker.dailyRate || 1800);
      const today = new Date();
      const year = parseInt((initialMonth || '2026-09').split('-')[0] || '2026', 10);
      const month = parseInt((initialMonth || '2026-09').split('-')[1] || '09', 10);
      const daysCount = new Date(year, month, 0).getDate();
      const initDay = Math.min(today.getDate(), daysCount);
      setSelectedDay(initDay);
      const initLog = monthLogs[initDay]
        ? { ...monthLogs[initDay] }
        : { status: '', checkIn: '08:00', checkOut: '17:00', notes: '' };
      setDraftLog(initLog);
      setIsDirty(false);
      setPendingAction(null);
      setSaveSuccessMsg(null);
    }
  }, [isOpen, worker, selectedMonth]);

  useEffect(() => {
    if (isOpen && worker && activeMonth) {
      const monthLogs = getLogsForMonth(worker.attendanceLogs, activeMonth);
      setSavedLogs(monthLogs);
      const today = new Date();
      const year = parseInt((activeMonth || '2026-09').split('-')[0] || '2026', 10);
      const month = parseInt((activeMonth || '2026-09').split('-')[1] || '09', 10);
      const daysCount = new Date(year, month, 0).getDate();
      const initDay = Math.min(today.getDate(), daysCount);
      setSelectedDay(initDay);
      const initLog = monthLogs[initDay]
        ? { ...monthLogs[initDay] }
        : { status: '', checkIn: '08:00', checkOut: '17:00', notes: '' };
      setDraftLog(initLog);
      setIsDirty(false);
      setSaveSuccessMsg(null);
    }
  }, [activeMonth]);

  if (!isOpen || !worker) return null;

  const [yearStr, monthStr] = activeMonth.split('-');
  const year = parseInt(yearStr || '2026', 10);
  const month = parseInt(monthStr || '09', 10);
  const daysInMonth = new Date(year, month, 0).getDate();

  const monthNamesTR: Record<number, string> = {
    1: 'Ocak', 2: 'Şubat', 3: 'Mart', 4: 'Nisan', 5: 'Mayıs', 6: 'Haziran',
    7: 'Temmuz', 8: 'Ağustos', 9: 'Eylül', 10: 'Ekim', 11: 'Kasım', 12: 'Aralık',
  };
  const monthName = monthNamesTR[month] || 'Eylül';

  const doPrevMonth = () => {
    const [y, m] = activeMonth.split('-').map((v) => parseInt(v, 10));
    let prevM = m - 1;
    let prevY = y;
    if (prevM < 1) {
      prevM = 12;
      prevY -= 1;
    }
    const newMonthStr = `${prevY}-${String(prevM).padStart(2, '0')}`;
    setActiveMonth(newMonthStr);
  };

  const doNextMonth = () => {
    const [y, m] = activeMonth.split('-').map((v) => parseInt(v, 10));
    let nextM = m + 1;
    let nextY = y;
    if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    const newMonthStr = `${nextY}-${String(nextM).padStart(2, '0')}`;
    setActiveMonth(newMonthStr);
  };

  const handleMonthChangeClick = (dir: 'prev' | 'next') => {
    if (isDirty) {
      setPendingAction({ type: 'CHANGE_MONTH', direction: dir });
    } else {
      if (dir === 'prev') doPrevMonth();
      else doNextMonth();
    }
  };

  const handleSelectDayClick = (targetDay: number) => {
    if (targetDay === selectedDay) return;
    if (isDirty) {
      setPendingAction({ type: 'SWITCH_DAY', targetDay });
    } else {
      doSwitchDay(targetDay);
    }
  };

  const doSwitchDay = (targetDay: number) => {
    setSelectedDay(targetDay);
    const logForTarget = savedLogs[targetDay]
      ? { ...savedLogs[targetDay] }
      : { status: '', checkIn: '08:00', checkOut: '17:00', notes: '' };
    setDraftLog(logForTarget);
    setIsDirty(false);
    setSaveSuccessMsg(null);
  };

  const handleCloseClick = () => {
    if (isDirty) {
      setPendingAction({ type: 'CLOSE' });
    } else {
      onClose();
    }
  };

  const handleDraftChange = (field: string, val: any) => {
    setDraftLog((prev: any) => {
      const updated = { ...prev, [field]: val };
      const savedForDay = savedLogs[selectedDay] || { status: '', checkIn: '08:00', checkOut: '17:00', notes: '' };
      const dirty =
        updated.status !== (savedForDay.status || '') ||
        updated.checkIn !== (savedForDay.checkIn || '08:00') ||
        updated.checkOut !== (savedForDay.checkOut || '17:00') ||
        updated.notes !== (savedForDay.notes || '');
      setIsDirty(dirty);
      return updated;
    });
    setSaveSuccessMsg(null);
  };

  // Save ONLY the selected day's log
  const handleSaveCurrentDay = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const updatedMonthLogs = {
      ...savedLogs,
      [selectedDay]: { ...draftLog },
    };
    setSavedLogs(updatedMonthLogs);
    setIsDirty(false);
    setSaveSuccessMsg(`${selectedDay} ${monthName} puantajı başarıyla kaydedildi.`);

    if (onSaveAttendance && worker) {
      const updatedAllLogs = {
        ...(worker.attendanceLogs || {}),
        [activeMonth]: updatedMonthLogs,
      };
      onSaveAttendance(worker.id, updatedAllLogs, dailyRate);
    }

    setTimeout(() => {
      setSaveSuccessMsg(null);
    }, 3500);

    return updatedMonthLogs;
  };

  const handleConfirmSaveAndProceed = () => {
    const updatedSaved = handleSaveCurrentDay();
    const action = pendingAction;
    setPendingAction(null);
    if (!action) return;

    if (action.type === 'SWITCH_DAY') {
      setSelectedDay(action.targetDay);
      const logForTarget = updatedSaved[action.targetDay]
        ? { ...updatedSaved[action.targetDay] }
        : { status: '', checkIn: '08:00', checkOut: '17:00', notes: '' };
      setDraftLog(logForTarget);
      setIsDirty(false);
    } else if (action.type === 'CLOSE') {
      onClose();
    } else if (action.type === 'CHANGE_MONTH') {
      if (action.direction === 'prev') doPrevMonth();
      else doNextMonth();
    }
  };

  const handleConfirmDiscardAndProceed = () => {
    const action = pendingAction;
    setPendingAction(null);
    setIsDirty(false);
    if (!action) return;

    if (action.type === 'SWITCH_DAY') {
      doSwitchDay(action.targetDay);
    } else if (action.type === 'CLOSE') {
      onClose();
    } else if (action.type === 'CHANGE_MONTH') {
      if (action.direction === 'prev') doPrevMonth();
      else doNextMonth();
    }
  };

  // Calculate top metrics from savedLogs (and reflect draftLog for selectedDay)
  const displayLogs = {
    ...savedLogs,
    ...(isDirty ? { [selectedDay]: draftLog } : {}),
  };

  let totalWorkedDays = 0;
  let totalWorkedHours = 0;
  let totalOvertimeHours = 0;
  let leaveDays = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const log = displayLogs[day];
    if (log && log.status) {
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
      } else if (log.status === 'LEAVE') {
        leaveDays += 1;
      }
    }
  }

  const totalEarnings = totalWorkedDays * dailyRate + totalOvertimeHours * (dailyRate / 8) * 1.5;

  const weekDayNames = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`rounded-3xl border w-full max-w-5xl overflow-hidden shadow-2xl ${cardBg} max-h-[90vh] flex flex-col relative`}>
        {/* HEADER */}
        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-rose-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md">
              {worker.fullName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <span>{worker.fullName} — Puantaj Takvimi</span>
                {isDirty && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-extrabold flex items-center gap-1">
                    ● Kaydedilmemiş Değişiklik
                  </span>
                )}
              </h3>
              <p className={`text-xs ${textSub}`}>
                <span className="text-[#f06e5b] font-bold">{worker.trade}</span> • {worker.projectName} • ₺{dailyRate.toLocaleString('tr-TR')}/gün
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1 px-2 py-1 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-300'}`}>
              <button
                type="button"
                onClick={() => handleMonthChangeClick('prev')}
                className="p-1 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
                title="Önceki Ay"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="month"
                value={activeMonth}
                onChange={(e) => {
                  if (e.target.value) {
                    setActiveMonth(e.target.value);
                  }
                }}
                className={`bg-transparent text-xs font-bold px-1 py-0.5 border-0 focus:outline-none ${textTitle}`}
              />
              <button
                type="button"
                onClick={() => handleMonthChangeClick('next')}
                className="p-1 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
                title="Sonraki Ay"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCloseClick}
              className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
          {/* TOP SUMMARY STAT CARDS */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className={`text-[11px] font-extrabold uppercase ${textSub}`}>Çalışılan Toplam Gün</div>
              <div className={`text-2xl font-black mt-1 ${textTitle}`}>{totalWorkedDays} Gün</div>
              <div className="text-[11px] text-emerald-500 font-bold mt-1">Puantaj Kayıtlı</div>
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className={`text-[11px] font-extrabold uppercase ${textSub}`}>Toplam Çalışılan Saat</div>
              <div className={`text-2xl font-black mt-1 ${textTitle}`}>{totalWorkedHours} Saat</div>
              <div className="text-[11px] text-amber-500 font-bold mt-1">
                {totalWorkedHours - totalOvertimeHours} Sa Normal - {totalOvertimeHours} Sa Mesai
              </div>
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className={`text-[11px] font-extrabold uppercase ${textSub}`}>Hafta İzni & İzinli Gün</div>
              <div className={`text-2xl font-black mt-1 ${textTitle}`}>{leaveDays} Gün</div>
              <div className="text-[11px] text-sky-400 font-bold mt-1">Haftalık İzin</div>
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className={`text-[11px] font-extrabold uppercase ${textSub}`}>Aylık Hak Ediş Tutarı</div>
              <div className="text-2xl font-black mt-1 text-emerald-400 font-mono">
                ₺{Math.round(totalEarnings).toLocaleString('tr-TR')}
              </div>
              <div className="text-[11px] text-emerald-500 font-bold mt-1">Hakediş Tutarı</div>
            </div>
          </div>

          {/* MAIN 2-COLUMN GRID (CALENDAR GRID + RIGHT EDIT PANEL) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: CALENDAR GRID (8 COLS) */}
            <div className="md:col-span-8 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className={`font-black text-sm ${textTitle}`}>{monthName} {year} Günlük Takvim Izgarası</h4>
                  <p className="text-[11px] text-rose-400 font-semibold">
                    {isDirty
                      ? '⚠️ Düzenlediğiniz günü kaydetmeden başka bir güne geçemezsiniz.'
                      : 'Güne tıklayarak Giriş/Çıkış saatlerini düzenleyin'}
                  </p>
                </div>
              </div>

              {/* WEEK DAY HEADERS */}
              <div className={`grid grid-cols-7 gap-2 text-center text-[11px] font-extrabold py-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600 font-bold'}`}>
                {weekDayNames.map((name, i) => (
                  <div key={name} className={i === 6 ? 'text-rose-500 font-extrabold' : ''}>
                    {name}
                  </div>
                ))}
              </div>

              {/* DAYS GRID */}
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                  const log = displayLogs[day];
                  const isSelected = selectedDay === day;

                  let statusText = 'Giriş Yok';
                  let hoursBadge = '-';
                  let bgStyle = isDarkMode
                    ? 'bg-slate-900/30 border-slate-800 text-slate-500 hover:border-slate-700'
                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300';

                  if (log && log.status) {
                    if (log.status === 'FULL_DAY') {
                      statusText = 'Tam Gün';
                      hoursBadge = '8 Sa';
                      bgStyle = isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-emerald-50 border-emerald-300 text-emerald-800';
                    } else if (log.status === 'HALF_DAY') {
                      statusText = 'Yarım Gün';
                      hoursBadge = '4 Sa';
                      bgStyle = isDarkMode ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' : 'bg-amber-50 border-amber-300 text-amber-800';
                    } else if (log.status === 'OVERTIME') {
                      statusText = 'Mesai';
                      const match = (log.notes || '').match(/(\d+)/);
                      const ot = match ? parseInt(match[1], 10) : 2;
                      hoursBadge = `${8 + ot} Sa`;
                      bgStyle = isDarkMode ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'bg-amber-100 border-amber-400 text-amber-900';
                    } else if (log.status === 'LEAVE') {
                      statusText = 'Hafta İzni';
                      hoursBadge = 'İzinli';
                      bgStyle = isDarkMode ? 'bg-sky-500/10 border-sky-500/30 text-sky-300' : 'bg-sky-50 border-sky-300 text-sky-800';
                    } else if (log.status === 'ABSENT') {
                      statusText = 'Gelmedi';
                      hoursBadge = '0 Sa';
                      bgStyle = isDarkMode ? 'bg-rose-500/10 border-rose-500/30 text-rose-300' : 'bg-rose-50 border-rose-300 text-rose-800';
                    }
                  }

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleSelectDayClick(day)}
                      className={`p-2.5 rounded-2xl border text-left flex flex-col justify-between h-20 transition-all relative ${bgStyle} ${
                        isSelected ? 'ring-2 ring-rose-500 border-rose-500 shadow-lg scale-105 z-10' : 'hover:opacity-90'
                      }`}
                    >
                      <div className="flex items-center justify-between font-black">
                        <span className="text-sm">{day}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${
                          isDarkMode ? 'bg-slate-900/40 border-slate-700/50 text-slate-300' : 'bg-slate-200/80 border-slate-300 text-slate-700'
                        }`}>
                          {hoursBadge}
                        </span>
                      </div>

                      <div className="text-[10px] font-extrabold truncate">
                        {statusText}
                      </div>

                      {isSelected && isDirty && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-500 border-2 border-slate-950 animate-ping" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT COLUMN: SELECTED DAY CONTROL PANEL (4 COLS) */}
            <div className="md:col-span-4 space-y-4">
              <form onSubmit={handleSaveCurrentDay} className={`p-5 rounded-3xl border ${isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-4`}>
                <div className="flex items-center justify-between">
                  <h4 className={`font-black text-sm flex items-center gap-2 ${textTitle}`}>
                    <Clock className="w-4 h-4 text-[#f06e5b]" />
                    <span>{selectedDay} {monthName} Giriş/Çıkış</span>
                  </h4>
                  {isDirty && (
                    <span className="text-[10px] font-extrabold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/30">
                      Değiştirildi
                    </span>
                  )}
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Puantaj / İzin Durumu</label>
                  <select
                    value={draftLog.status || ''}
                    onChange={(e) => handleDraftChange('status', e.target.value)}
                    className={`w-full rounded-xl px-3 py-2 border font-bold focus:outline-none ${inputBg}`}
                  >
                    <option value="">- Giriş Yapılmadı (Boş) -</option>
                    <option value="FULL_DAY">Tam Gün (08:00 - 17:00 • 8 Sa)</option>
                    <option value="HALF_DAY">Yarım Gün (08:00 - 12:00 • 4 Sa)</option>
                    <option value="OVERTIME">Fazla Mesai (08:00 - 19:00 • 10 Sa)</option>
                    <option value="LEAVE">Hafta İzni / Tatil (0 Sa)</option>
                    <option value="ABSENT">Gelmedi / İzinli (0 Sa)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Giriş Saati</label>
                    <input
                      type="time"
                      value={draftLog.checkIn || '08:00'}
                      onChange={(e) => handleDraftChange('checkIn', e.target.value)}
                      className={`w-full rounded-xl px-3 py-2 border font-mono font-bold focus:outline-none ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className={`block mb-1 font-bold ${textSub}`}>Çıkış Saati</label>
                    <input
                      type="time"
                      value={draftLog.checkOut || '17:00'}
                      onChange={(e) => handleDraftChange('checkOut', e.target.value)}
                      className={`w-full rounded-xl px-3 py-2 border font-mono font-bold focus:outline-none ${inputBg}`}
                    />
                  </div>
                </div>

                <div className={`p-3 rounded-2xl border flex items-center justify-between font-bold ${
                  isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-100/80 border-slate-200'
                }`}>
                  <span className={textSub}>Hesaplanan Çalışma/Mesai:</span>
                  <span className="text-sm font-extrabold text-[#f06e5b]">
                    {!draftLog.status || draftLog.status === 'LEAVE' || draftLog.status === 'ABSENT'
                      ? '0 Saat'
                      : draftLog.status === 'HALF_DAY'
                      ? '4 Saat'
                      : draftLog.status === 'OVERTIME'
                      ? '10 Saat'
                      : '8 Saat'}
                  </span>
                </div>

                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Günlük Not / İzin Açıklaması</label>
                  <input
                    type="text"
                    placeholder="ör: Hafta İzni veya Özel çalışma"
                    value={draftLog.notes || ''}
                    onChange={(e) => handleDraftChange('notes', e.target.value)}
                    className={`w-full rounded-xl px-3 py-2 border focus:outline-none ${inputBg}`}
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full py-3 font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all ${
                    isDirty
                      ? 'bg-gradient-to-r from-[#f06e5b] to-[#e85442] shadow-rose-500/30 scale-[1.02] ring-2 ring-rose-500 text-white'
                      : isDarkMode
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                      : 'bg-slate-200 hover:bg-slate-300 text-slate-800 border border-slate-300'
                  }`}
                >
                  <Save className="w-4 h-4" />
                  <span>{selectedDay} {monthName} Puantajını Kaydet</span>
                </button>

                {saveSuccessMsg && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[11px] text-center flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{saveSuccessMsg}</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* UNSAVED CHANGES WARNING MODAL OVERLAY */}
        {pendingAction !== null && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className={`p-6 rounded-3xl border w-full max-w-md shadow-2xl space-y-4 ${cardBg}`}>
              <div className="flex items-center gap-3 text-amber-400">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 flex items-center justify-center border border-amber-500/30">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className={`font-black text-base ${textTitle}`}>Kaydedilmemiş Değişiklik Var!</h4>
                  <p className="text-xs text-amber-400 font-bold">{selectedDay} {monthName} Puantajı</p>
                </div>
              </div>

              <p className={`text-xs ${textSub}`}>
                Düzenlediğiniz <strong className="text-white">{selectedDay} {monthName}</strong> gününe ait puantaj bilgileri henüz kaydedilmedi. Lütfen ne yapmak istediğinizi seçin:
              </p>

              <div className="space-y-2 pt-2 font-bold text-xs">
                <button
                  type="button"
                  onClick={handleConfirmSaveAndProceed}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl shadow-md flex items-center justify-center gap-2 hover:opacity-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{selectedDay} {monthName} Puantajını Kaydet ve Devam Et</span>
                </button>

                <button
                  type="button"
                  onClick={handleConfirmDiscardAndProceed}
                  className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl flex items-center justify-center gap-2"
                >
                  <span>Kaydetmeden İlerle (Değişiklikleri Sil)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  className={`w-full py-2.5 rounded-xl border transition-colors ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                >
                  <span>Düzenlemeye Dön (Vazgeç)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

