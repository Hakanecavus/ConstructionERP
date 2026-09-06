'use client';

import React from 'react';
import {
  FileSpreadsheet,
  Printer,
  CalendarDays,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
  CheckCircle2,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  MessageSquare,
  Check,
  Ban,
  RotateCcw,
  Building2,
  Plus,
} from 'lucide-react';
import { formatDateTimeTR } from '../../utils/exportUtils';
import { renderCustomCalendarDays } from '../../utils/dateUtils';
import { CustomRole, hasPermission } from '../../types/rbac';

interface TasksModuleProps {
  currentUserRole?: string;
  customRoles?: CustomRole[];
  tasks?: any[];
  filteredTasks?: any[];
  selectedTaskDate?: string;
  setSelectedTaskDate?: (date: string) => void;
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  isCalendarOpen?: boolean;
  setIsCalendarOpen?: (open: boolean) => void;
  calendarViewDate?: Date;
  setCalendarViewDate?: (date: Date) => void;
  handlePrevDay?: () => void;
  handleGoToday?: () => void;
  handleNextDay?: () => void;
  taskSearchQuery?: string;
  setTaskSearchQuery?: (query: string) => void;
  taskStatusFilter?: string;
  setTaskStatusFilter?: (filter: any) => void;
  systemSettings?: any;
  carriedOverTasksCount?: number;
  handleExportTasksCSV?: () => void;
  handleExportTasksPDF?: () => void;
  setPreviewImageModal?: (config: any) => void;
  setSelectedTaskForAction?: (task: any) => void;
  setShowCompleteTaskModal?: (show: boolean) => void;
  setShowAddArchitectNoteModal?: (show: boolean) => void;
  setShowAddTaskModal?: (show: boolean) => void;
  onOpenAddTaskModal?: () => void;
  setEditingTask?: (task: any) => void;
  setShowEditTaskModal?: (show: boolean) => void;
  handleSoftDeleteTask?: (task: any) => void;
  handleRestoreTask?: (task: any) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
}

export const TasksModule: React.FC<TasksModuleProps> = ({
  tasks = [],
  filteredTasks = [],
  selectedTaskDate = new Date().toISOString().split('T')[0],
  setSelectedTaskDate = () => {},
  selectedProjectId = 'ALL',
  activeSelectedProjectName = 'Tüm Projeler',
  isCalendarOpen: propsIsCalendarOpen,
  setIsCalendarOpen: propsSetIsCalendarOpen,
  calendarViewDate: propsCalendarViewDate,
  setCalendarViewDate: propsSetCalendarViewDate,
  handlePrevDay,
  handleGoToday,
  handleNextDay,
  taskSearchQuery = '',
  setTaskSearchQuery = () => {},
  taskStatusFilter = 'ALL',
  setTaskStatusFilter = () => {},
  systemSettings = {},
  carriedOverTasksCount = 0,
  handleExportTasksCSV = () => {},
  handleExportTasksPDF = () => {},
  setPreviewImageModal = () => {},
  setSelectedTaskForAction = () => {},
  setShowCompleteTaskModal = () => {},
  setShowAddArchitectNoteModal = () => {},
  setShowAddTaskModal,
  onOpenAddTaskModal,
  setEditingTask = () => {},
  setShowEditTaskModal = () => {},
  handleSoftDeleteTask = () => {},
  handleRestoreTask = () => {},
  currentUserRole = 'IT_ADMIN',
  customRoles = [],
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  badgeCoral = 'bg-amber-500/20 text-amber-400',
}) => {
  // Autonomous fallback state for calendar popover and date view
  const [internalCalendarOpen, setInternalCalendarOpen] = React.useState(false);
  const [internalCalendarViewDate, setInternalCalendarViewDate] = React.useState<Date>(() => {
    return selectedTaskDate ? new Date(selectedTaskDate) : new Date();
  });

  const isCalOpen = propsIsCalendarOpen !== undefined ? propsIsCalendarOpen : internalCalendarOpen;

  const toggleCalendarOpen = () => {
    if (propsSetIsCalendarOpen) {
      propsSetIsCalendarOpen(!isCalOpen);
    }
    setInternalCalendarOpen(!isCalOpen);
  };

  const calViewDate = propsCalendarViewDate || internalCalendarViewDate;

  const updateCalendarViewDate = (d: Date) => {
    if (propsSetCalendarViewDate) {
      propsSetCalendarViewDate(d);
    }
    setInternalCalendarViewDate(d);
  };

  const onPrevDayClick = () => {
    const cur = selectedTaskDate ? new Date(selectedTaskDate) : new Date();
    cur.setDate(cur.getDate() - 1);
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const d = String(cur.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;
    setSelectedTaskDate(iso);
    updateCalendarViewDate(cur);
    if (handlePrevDay) handlePrevDay();
  };

  const onNextDayClick = () => {
    const cur = selectedTaskDate ? new Date(selectedTaskDate) : new Date();
    cur.setDate(cur.getDate() + 1);
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const d = String(cur.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;
    setSelectedTaskDate(iso);
    updateCalendarViewDate(cur);
    if (handleNextDay) handleNextDay();
  };

  const onGoTodayClick = () => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;
    setSelectedTaskDate(iso);
    updateCalendarViewDate(today);
    if (handleGoToday) handleGoToday();
  };

  const calendarDays = renderCustomCalendarDays(calViewDate);

  // Internal search & status filter state fallbacks
  const [internalSearchQuery, setInternalSearchQuery] = React.useState('');
  const [internalStatusFilter, setInternalStatusFilter] = React.useState('ACTIVE');

  const activeSearchQuery = taskSearchQuery !== undefined && taskSearchQuery !== '' ? taskSearchQuery : internalSearchQuery;
  const activeStatusFilter = taskStatusFilter || internalStatusFilter;

  const handleStatusChange = (val: string) => {
    setInternalStatusFilter(val);
    if (setTaskStatusFilter) setTaskStatusFilter(val);
  };

  const handleSearchChange = (val: string) => {
    setInternalSearchQuery(val);
    if (setTaskSearchQuery) setTaskSearchQuery(val);
  };

  // Use props filteredTasks if provided, otherwise fallback to tasks or empty array
  const sourceTasks = (filteredTasks && filteredTasks.length > 0) ? filteredTasks : (tasks || []);

  const displayTasks = React.useMemo(() => {
    return sourceTasks.filter((task: any) => {
      // 1. Search Query Filter
      if (activeSearchQuery && activeSearchQuery.trim() !== '') {
        const query = activeSearchQuery.toLowerCase();
        const titleMatch = task.title && task.title.toLowerCase().includes(query);
        const descMatch = task.description && task.description.toLowerCase().includes(query);
        const subMatch = task.subcontractorName && task.subcontractorName.toLowerCase().includes(query);
        const workerMatch = task.assignedWorkerNames && task.assignedWorkerNames.some((w: string) => w.toLowerCase().includes(query));
        if (!titleMatch && !descMatch && !subMatch && !workerMatch) {
          return false;
        }
      }

      // 2. Status Filter
      if (activeStatusFilter === 'ACTIVE') {
        if (task.isCancelled || task.status === 'CANCELLED' || task.status === 'COMPLETED') return false;
      } else if (activeStatusFilter === 'PLANNED') {
        if (task.status !== 'PLANNED' && task.status !== 'IN_PROGRESS') return false;
      } else if (activeStatusFilter === 'COMPLETED') {
        if (task.status !== 'COMPLETED') return false;
      } else if (activeStatusFilter === 'CARRIED_OVER') {
        if (task.status !== 'CARRIED_OVER') return false;
      } else if (activeStatusFilter === 'CANCELLED') {
        if (!task.isCancelled && task.status !== 'CANCELLED') return false;
      }

      return true;
    });
  }, [sourceTasks, activeSearchQuery, activeStatusFilter]);

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* MODULE CARD HEADER */}
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg ${textTitle}`}>
            Saha Görev & İş Planlama {selectedProjectId !== 'ALL' && `(${activeSelectedProjectName})`}
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Seçili şantiye ve tarihte planlanan imalat görevleri, taşeron işleri ve devreden saha imalatları.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(Boolean(setShowAddTaskModal) || Boolean(onOpenAddTaskModal)) && hasPermission(currentUserRole || '', 'tasks:create', customRoles) && (
            <button
              onClick={() => {
                if (setShowAddTaskModal) setShowAddTaskModal(true);
                if (onOpenAddTaskModal) onOpenAddTaskModal();
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Görev Planla</span>
            </button>
          )}

          <button
            onClick={handleExportTasksCSV}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
            }`}
            title="Görev listesini Excel (CSV) dosyası olarak indir"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>

          <button
            onClick={handleExportTasksPDF}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
            }`}
            title="Görev planlama raporunu PDF / Yazıcı çıktısı al"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* CUSTOM DATEPICKER & DYNAMIC WEEK STRIP BAR */}
      <div className={`p-6 border-b flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        {/* Left side: Custom Styled Calendar Trigger Button */}
        <div className="flex items-center gap-3 relative">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#f06e5b] to-[#ff8a75] text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-500/20">
            <CalendarDays className="w-5 h-5" />
          </div>

          <div>
            <span className={`block text-[11px] font-bold uppercase tracking-wider ${textSub}`}>İş Planı Tarihi:</span>
            <div className="flex items-center gap-2 mt-0.5">
              <button
                type="button"
                onClick={toggleCalendarOpen}
                className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                  isCalOpen
                    ? 'bg-rose-500/10 text-[#f06e5b] border-rose-500/40 ring-2 ring-rose-500/20'
                    : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-600' : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300'
                }`}
              >
                <CalendarIcon className="w-4 h-4 text-[#f06e5b]" />
                <span>
                  {new Date(selectedTaskDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'short' })}
                </span>
              </button>

              <button
                type="button"
                onClick={onPrevDayClick}
                className={`p-1.5 rounded-xl border transition-all ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'}`}
                title="Önceki Gün"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onGoTodayClick}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  selectedTaskDate === new Date().toISOString().split('T')[0]
                    ? 'bg-[#f06e5b] text-white border-[#f06e5b]'
                    : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                Bugün
              </button>

              <button
                type="button"
                onClick={onNextDayClick}
                className={`p-1.5 rounded-xl border transition-all ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'}`}
                title="Sonraki Gün"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* HIGH-END CUSTOM CALENDAR DROPDOWN POPOVER */}
          {isCalOpen && (
            <div className={`absolute left-0 top-14 mt-2 w-80 rounded-3xl border shadow-2xl z-40 p-5 backdrop-blur-xl ${
              isDarkMode ? 'bg-slate-900/95 border-slate-800 text-slate-100' : 'bg-white/95 border-slate-200 text-slate-800'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={() => {
                    const prevM = new Date(calViewDate);
                    prevM.setMonth(prevM.getMonth() - 1);
                    updateCalendarViewDate(prevM);
                  }}
                  className={`p-1.5 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'}`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="font-extrabold text-sm text-[#f06e5b]">
                  {calViewDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextM = new Date(calViewDate);
                    nextM.setMonth(nextM.getMonth() + 1);
                    updateCalendarViewDate(nextM);
                  }}
                  className={`p-1.5 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'}`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center text-[11px] font-bold text-slate-400 mb-2">
                <div>Pzt</div><div>Sal</div><div>Çar</div><div>Per</div><div>Cum</div><div>Cmt</div><div className="text-rose-500">Paz</div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-xs">
                {calendarDays.map((cell, idx) => {
                  const isSelected = selectedTaskDate === cell.isoStr;
                  const isToday = cell.isoStr === new Date().toISOString().split('T')[0];

                  if (!cell.isCurrentMonth) {
                    return (
                      <div key={idx} className={`h-8 flex items-center justify-center text-[11px] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                        {cell.dayNum}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={cell.isOutside}
                      onClick={() => {
                        setSelectedTaskDate(cell.isoStr);
                        toggleCalendarOpen();
                      }}
                      className={`h-8 w-8 text-xs font-bold rounded-xl transition-all flex items-center justify-center ${
                        cell.isOutside
                          ? 'opacity-30 cursor-not-allowed text-slate-400'
                          : isSelected
                          ? 'bg-[#f06e5b] text-white shadow-md font-black'
                          : isToday
                          ? 'bg-rose-500/20 text-[#f06e5b] border border-rose-500/40 font-extrabold'
                          : isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-rose-50 text-slate-800'
                      }`}
                    >
                      {cell.dayNum}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onGoTodayClick}
                  className="text-xs font-bold text-[#f06e5b] hover:underline"
                >
                  Bugüne Git ({new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })})
                </button>
                <button
                  type="button"
                  onClick={toggleCalendarOpen}
                  className={`text-xs font-bold px-3 py-1 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'}`}
                >
                  Kapat
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
        </div>
      </div>

      {/* CARRIED OVER TASK ALERT BANNER */}
      {systemSettings.autoCarryoverEnabled && carriedOverTasksCount > 0 && (
        <div className={`px-6 py-3.5 border-b bg-amber-500/10 ${isDarkMode ? 'border-slate-800 text-amber-400' : 'border-slate-200 text-amber-800'} flex items-center justify-between text-xs font-bold`}>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
            <span>
              Dikkat: Geçmiş günden tamamlanmayıp <strong>otomatik devreden {carriedOverTasksCount} adet iş</strong> seçili {formatDateTimeTR(selectedTaskDate)} tarihli listenize eklendi!
            </span>
          </div>
          <span className="bg-amber-500 text-white px-2.5 py-1 rounded-full text-[10px] font-black">
            Otomatik Devir Aktif
          </span>
        </div>
      )}

      {/* TASK LIVE SEARCH TOOLBAR */}
      <div className={`p-4 border-b flex items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full max-w-md">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Görev başlığı, taşeron adı, açıklama veya not ile canlı ara..."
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
            <option value="ACTIVE">📋 Tüm Aktif Görevler</option>
            <option value="PLANNED">📌 Planlanan / Devam Eden</option>
            <option value="COMPLETED">✅ Tamamlanan Görevler</option>
            <option value="CARRIED_OVER">🔄 Devreden İşler</option>
            <option value="CANCELLED">🔴 İptal Edilen Görevler</option>
            <option value="ALL">🌐 Tüm Görevler</option>
          </select>

          <div className="text-xs font-bold text-slate-500 shrink-0">
            <span>{displayTasks.length} Görev Listeleniyor</span>
          </div>
        </div>
      </div>

      {/* TASKS LIST GRID */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayTasks.length === 0 ? (
            <div className={`col-span-2 p-12 text-center rounded-3xl border ${cardBg}`}>
              <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className={`font-bold text-sm ${textTitle}`}>Seçili Filtrelere Uygun Görev Bulunamadı</p>
              <p className={`text-xs mt-1 ${textSub}`}>Tarih veya şantiye seçiminizi değiştirerek tekrar deneyebilirsiniz.</p>
            </div>
          ) : (
            displayTasks.map((task) => (
              <div
                key={task.id}
                className={`p-5 rounded-3xl border transition-all flex flex-col justify-between relative ${cardBg} ${
                  task.isCancelled ? 'opacity-50 grayscale bg-rose-500/5' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-[#f06e5b] flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{task.projectName}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {task.isCancelled ? (
                        <span className="bg-rose-500/20 text-rose-500 text-[10px] px-2.5 py-0.5 rounded-full font-black border border-rose-500/30 flex items-center gap-1">
                          <Ban className="w-3 h-3" /> İptal Edildi
                        </span>
                      ) : task.status === 'COMPLETED' ? (
                        <span className="bg-emerald-500/20 text-emerald-500 text-[10px] px-2.5 py-0.5 rounded-full font-black border border-emerald-500/30 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Tamamlandı
                        </span>
                      ) : task.status === 'CARRIED_OVER' ? (
                        <span className="bg-amber-500/20 text-amber-500 text-[10px] px-2.5 py-0.5 rounded-full font-black border border-amber-500/30 flex items-center gap-1">
                          <RotateCcw className="w-3 h-3" /> Devretti ({task.carriedFromDate})
                        </span>
                      ) : (
                        <span className="bg-slate-500/20 text-slate-400 text-[10px] px-2.5 py-0.5 rounded-full font-black border border-slate-500/30">
                          Planlandı
                        </span>
                      )}

                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                          task.priority === 'Yüksek'
                            ? 'bg-rose-500/10 text-rose-500 border border-rose-500/30'
                            : 'bg-slate-500/10 text-slate-400 border border-slate-500/30'
                        }`}
                      >
                        {task.priority} Öncelik
                      </span>
                    </div>
                  </div>

                  <h4 className={`font-bold text-sm mb-1.5 ${textTitle}`}>{task.title}</h4>
                  <p className={`text-xs mb-3 line-clamp-2 ${textSub}`}>{task.description}</p>

                  {/* ASSIGNED PERSONNEL OR SUBCONTRACTOR */}
                  <div className="flex items-center gap-2 mb-3 text-xs">
                    <span className="text-slate-400 font-semibold">Sorumlu:</span>
                    {task.subcontractorName ? (
                      <span className="bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-md text-[11px] font-bold border border-amber-500/20">
                        🏢 {task.subcontractorName}
                      </span>
                    ) : task.assignedWorkerNames && task.assignedWorkerNames.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {task.assignedWorkerNames.map((worker: string, i: number) => (
                          <span key={i} className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${isDarkMode ? 'bg-slate-800 text-slate-200 border-slate-700' : 'bg-slate-100 text-slate-800 border-slate-200'}`}>
                            👤 {worker}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-500 italic text-[11px]">Belirtilmedi</span>
                    )}
                  </div>

                  {/* ARCHITECT REVISION NOTES */}
                  {task.architectNotes && task.architectNotes.length > 0 && (
                    <div className={`mt-3 p-3 rounded-2xl border text-xs space-y-1 ${
                      isDarkMode ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-300'
                    }`}>
                      <div className={`font-extrabold flex items-center gap-1 text-[11px] ${
                        isDarkMode ? 'text-amber-400' : 'text-amber-800 font-black'
                      }`}>
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Şantiye Mimarı Revizyon Notları:</span>
                      </div>
                      {task.architectNotes.map((note: string, idx: number) => (
                        <p key={idx} className={`text-[11px] pl-4 italic ${
                          isDarkMode ? 'text-amber-200' : 'text-amber-950 font-semibold'
                        }`}>
                          • {note}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* COMPLETION PHOTO & NOTES IF COMPLETED */}
                  {task.status === 'COMPLETED' && !task.isCancelled && (
                    <div className="mt-3 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs space-y-2">
                      <div className="text-emerald-800 dark:text-emerald-300 font-extrabold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Bitirme Notu: {task.completionNotes}</span>
                      </div>
                      {task.completionPhotoUrl && task.completionPhotoUrl.trim() !== '' && (
                        <div
                          onClick={() =>
                            setPreviewImageModal({
                              isOpen: true,
                              url: task.completionPhotoUrl,
                              title: `${task.projectName} - ${task.title}`,
                            })
                          }
                          className="rounded-xl overflow-hidden h-44 border border-emerald-500/40 cursor-pointer relative group mt-2 shadow-sm"
                          title="Fotoğrafı Tam Ekran İncelemek İçin Tıklayın"
                        >
                          <img
                            src={task.completionPhotoUrl}
                            alt="Saha İmalat Görseli"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-xs gap-1.5 backdrop-blur-[2px]">
                            <Eye className="w-4 h-4 text-emerald-400" />
                            <span>Tam Ekran İncele</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Action Buttons */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 mt-4">
                  <div className="flex items-center gap-2">
                    {hasPermission(currentUserRole || '', 'tasks:architect_note', customRoles) && (
                      <button
                        onClick={() => {
                          setSelectedTaskForAction(task);
                          setShowAddArchitectNoteModal(true);
                        }}
                        className="px-3 py-1.5 bg-amber-500/10 text-amber-500 border border-amber-500/30 rounded-xl text-xs font-bold hover:bg-amber-500/20 flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Mimar Notu Ekle</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!task.isCancelled && task.status !== 'COMPLETED' && hasPermission(currentUserRole || '', 'tasks:complete', customRoles) && (
                      <button
                        onClick={() => {
                          setSelectedTaskForAction(task);
                          setShowCompleteTaskModal(true);
                        }}
                        className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-xs font-bold hover:opacity-95 shadow-sm shadow-emerald-600/20 flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>İşi Tamamla</span>
                      </button>
                    )}

                    {hasPermission(currentUserRole || '', 'tasks:edit', customRoles) && (
                      <button
                        onClick={() => {
                          setEditingTask(task);
                          setShowEditTaskModal(true);
                        }}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Görevi Düzenle"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    )}

                    {hasPermission(currentUserRole || '', 'tasks:delete', customRoles) && (
                      <>
                        {task.isCancelled ? (
                          <button
                            onClick={() => handleRestoreTask(task)}
                            className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold hover:bg-emerald-500/20 flex items-center gap-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Geri Yükle</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSoftDeleteTask(task)}
                            className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 dark:border-rose-900/50 transition-colors"
                            title="Görevi İptal Et"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </>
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
