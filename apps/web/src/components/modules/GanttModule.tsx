'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Filter,
  X,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ChevronRight,
  TrendingUp,
  Edit,
  Trash2,
  RotateCcw,
  Zap,
  GripVertical,
  ArrowRight,
  Link2,
  MoveHorizontal,
  ChevronUp,
  ChevronDown,
  Eye,
} from 'lucide-react';
import { exportToCSV, exportToPDFPrint } from '../../utils/exportUtils';
import { PartySelectDropdown } from '../common/PartySelectDropdown';

export interface GanttTask {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  tradeCategory: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  durationDays: number;
  progressPercentage: number;
  assignedTeam: string;
  predecessorTaskId?: string; // ID of predecessor task
  isCriticalPath: boolean;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'DELAYED';
  isCancelled?: boolean;
}

interface GanttModuleProps {
  tasks?: GanttTask[];
  projects?: any[];
  subcontractors?: any[];
  personnel?: any[];
  selectedProjectId?: string;
  activeSelectedProjectName?: string;
  handleAddTask?: (task: GanttTask) => void;
  handleUpdateTask?: (task: GanttTask) => void;
  handleReorderTasks?: (reorderedTasks: GanttTask[]) => void;
  handleSoftDeleteTask?: (id: string) => void;
  handleRestoreTask?: (id: string) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeGreen?: string;
}

interface DragState {
  taskId: string;
  mode: 'MOVE' | 'RESIZE_LEFT' | 'RESIZE_RIGHT';
  startX: number;
  initialStartMs: number;
  initialEndMs: number;
  currentStartMs: number;
  currentEndMs: number;
}

const INITIAL_GANTT_TASKS: GanttTask[] = [];

export const GanttModule: React.FC<GanttModuleProps> = ({
  tasks: propTasks = [],
  projects = [],
  subcontractors = [],
  personnel = [],
  selectedProjectId = 'ALL',
  activeSelectedProjectName = 'Tüm Projeler',
  handleAddTask = () => {},
  handleUpdateTask = () => {},
  handleReorderTasks = () => {},
  handleSoftDeleteTask = () => {},
  handleRestoreTask = () => {},
  isDarkMode = false,
  cardBg = 'bg-slate-900',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  inputBg = 'bg-slate-800',
  badgeGreen = 'bg-emerald-500/20 text-emerald-400',
}) => {
  const [localTasks, setLocalTasks] = useState<GanttTask[]>(() => {
    if (propTasks && propTasks.length > 0) return propTasks;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('erp_gantt_tasks');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('erp_gantt_tasks', JSON.stringify(localTasks));
    }
  }, [localTasks]);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showCancelled, setShowCancelled] = useState(false);
  const [showOnlyCritical, setShowOnlyCritical] = useState(false);

  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<GanttTask | null>(null);

  const [selectedGanttTaskDetail, setSelectedGanttTaskDetail] = useState<GanttTask | null>(null);

  const [dragState, setDragState] = useState<DragState | null>(null);
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const hasDraggedRef = useRef<boolean>(false);

  const [newTask, setNewTask] = useState<Partial<GanttTask>>({
    projectId: projects[0]?.id || 'proj-1',
    title: '',
    tradeCategory: 'Kaba Yapı',
    startDate: '2026-09-01',
    endDate: '2026-09-20',
    durationDays: 20,
    progressPercentage: 0,
    assignedTeam: '',
    predecessorTaskId: '',
    isCriticalPath: false,
    status: 'NOT_STARTED',
  });

  const categories = ['Kaba Yapı', 'İzolasyon & Yalıtım', 'Mekanik & Tesisat', 'Elektrik Altyapı', 'İnce Yapı & Cephe'];

  const filteredTasks = localTasks.filter((t) => {
    const matchCancelled = showCancelled ? true : !t.isCancelled;
    const matchProject = selectedProjectId === 'ALL' || t.projectId === selectedProjectId;
    const matchCategory = categoryFilter === 'ALL' || t.tradeCategory === categoryFilter;
    const matchCritical = showOnlyCritical ? t.isCriticalPath : true;
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q || t.title.toLowerCase().includes(q) || t.assignedTeam.toLowerCase().includes(q) || t.tradeCategory.toLowerCase().includes(q);

    return matchCancelled && matchProject && matchCategory && matchCritical && matchQuery;
  });

  // TIMELINE BOUNDS (Date Range)
  const getTimelineBounds = () => {
    if (filteredTasks.length === 0) {
      const today = new Date('2026-08-01');
      const end = new Date('2026-10-31');
      return { start: today, end, totalDays: 92 };
    }

    let minTime = Infinity;
    let maxTime = -Infinity;

    filteredTasks.forEach((t) => {
      const s = new Date(t.startDate).getTime();
      const e = new Date(t.endDate).getTime();
      if (!isNaN(s) && s < minTime) minTime = s;
      if (!isNaN(e) && e > maxTime) maxTime = e;
    });

    if (minTime === Infinity || maxTime === -Infinity) {
      minTime = new Date('2026-08-01').getTime();
      maxTime = new Date('2026-10-31').getTime();
    }

    const start = new Date(minTime - 2 * 24 * 60 * 60 * 1000);
    const end = new Date(maxTime + 5 * 24 * 60 * 60 * 1000);
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) || 30;

    return { start, end, totalDays };
  };

  const timelineBounds = getTimelineBounds();

  // Generate ticks (days/weeks)
  const generateTimelineTicks = () => {
    const ticks = [];
    const curr = new Date(timelineBounds.start);
    while (curr <= timelineBounds.end) {
      ticks.push(new Date(curr));
      curr.setDate(curr.getDate() + 4);
    }
    return ticks;
  };

  const timelineTicks = generateTimelineTicks();

  // Task bar position helper
  const getTaskBarStyle = (task: GanttTask) => {
    let startMs = new Date(task.startDate).getTime();
    let endMs = new Date(task.endDate).getTime();

    if (dragState && dragState.taskId === task.id) {
      startMs = dragState.currentStartMs;
      endMs = dragState.currentEndMs;
    }

    const timelineStart = timelineBounds.start.getTime();
    const totalDurationMs = timelineBounds.end.getTime() - timelineStart;

    const leftPercent = Math.max(0, ((startMs - timelineStart) / totalDurationMs) * 100);
    const widthPercent = Math.max(4, Math.min(100 - leftPercent, ((endMs - startMs) / totalDurationMs) * 100));

    return {
      left: `${leftPercent.toFixed(2)}%`,
      width: `${widthPercent.toFixed(2)}%`,
    };
  };

  // MOUSE DRAG & RESIZE EVENT LISTENERS
  const handleBarMouseDown = (
    e: React.MouseEvent,
    task: GanttTask,
    mode: 'MOVE' | 'RESIZE_LEFT' | 'RESIZE_RIGHT'
  ) => {
    e.stopPropagation();
    hasDraggedRef.current = false;

    const startMs = new Date(task.startDate).getTime();
    const endMs = new Date(task.endDate).getTime();

    setDragState({
      taskId: task.id,
      mode,
      startX: e.clientX,
      initialStartMs: startMs,
      initialEndMs: endMs,
      currentStartMs: startMs,
      currentEndMs: endMs,
    });
  };

  useEffect(() => {
    if (!dragState) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!timelineContainerRef.current) return;

      if (Math.abs(e.clientX - dragState.startX) > 4) {
        hasDraggedRef.current = true;
      }

      const rect = timelineContainerRef.current.getBoundingClientRect();
      const deltaX = e.clientX - dragState.startX;
      const msPerPx = (timelineBounds.end.getTime() - timelineBounds.start.getTime()) / rect.width;
      const deltaMs = deltaX * msPerPx;

      const dayMs = 24 * 60 * 60 * 1000;
      const snappedDeltaMs = Math.round(deltaMs / dayMs) * dayMs;

      let newStartMs = dragState.initialStartMs;
      let newEndMs = dragState.initialEndMs;

      if (dragState.mode === 'MOVE') {
        newStartMs += snappedDeltaMs;
        newEndMs += snappedDeltaMs;
      } else if (dragState.mode === 'RESIZE_LEFT') {
        newStartMs = Math.min(dragState.initialEndMs - dayMs, dragState.initialStartMs + snappedDeltaMs);
      } else if (dragState.mode === 'RESIZE_RIGHT') {
        newEndMs = Math.max(dragState.initialStartMs + dayMs, dragState.initialEndMs + snappedDeltaMs);
      }

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              currentStartMs: newStartMs,
              currentEndMs: newEndMs,
            }
          : null
      );
    };

    const handleMouseUp = () => {
      if (!dragState) return;
      const taskToUpdate = filteredTasks.find((t) => t.id === dragState.taskId);
      if (taskToUpdate) {
        const newStartStr = new Date(dragState.currentStartMs).toISOString().split('T')[0];
        const newEndStr = new Date(dragState.currentEndMs).toISOString().split('T')[0];
        const diffDays = Math.ceil((dragState.currentEndMs - dragState.currentStartMs) / (1000 * 60 * 60 * 24)) || 1;

        const updatedTask = {
          ...taskToUpdate,
          startDate: newStartStr,
          endDate: newEndStr,
          durationDays: diffDays,
        };
        setLocalTasks((prev) => prev.map((item) => (item.id === updatedTask.id ? updatedTask : item)));
        handleUpdateTask(updatedTask);
      }
      setDragState(null);

      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 200);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, filteredTasks, handleUpdateTask, timelineBounds]);

  const [draggedRowId, setDraggedRowId] = useState<string | null>(null);
  const [dragOverRowId, setDragOverRowId] = useState<string | null>(null);

  const handleRowDragStart = (e: React.DragEvent, id: string) => {
    setDraggedRowId(id);
    e.dataTransfer.setData('text/plain', id);
  };

  const handleRowDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (dragOverRowId !== id) {
      setDragOverRowId(id);
    }
  };

  const handleRowDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedRowId || draggedRowId === targetId) return;

    const draggedIndex = filteredTasks.findIndex((t) => t.id === draggedRowId);
    const targetIndex = filteredTasks.findIndex((t) => t.id === targetId);

    if (draggedIndex !== -1 && targetIndex !== -1) {
      const reordered = [...filteredTasks];
      const [removed] = reordered.splice(draggedIndex, 1);
      reordered.splice(targetIndex, 0, removed);

      setLocalTasks(reordered);
      if (handleReorderTasks) {
        handleReorderTasks(reordered);
      } else {
        reordered.forEach((task) => handleUpdateTask(task));
      }
    }

    setDraggedRowId(null);
    setDragOverRowId(null);
  };

  const moveTaskPosition = (task: GanttTask, direction: 'UP' | 'DOWN') => {
    const taskIndex = filteredTasks.findIndex((t) => t.id === task.id);
    if (taskIndex === -1) return;

    const targetIndex = direction === 'UP' ? taskIndex - 1 : taskIndex + 1;
    if (targetIndex < 0 || targetIndex >= filteredTasks.length) return;

    const reordered = [...filteredTasks];
    const [moved] = reordered.splice(taskIndex, 1);
    reordered.splice(targetIndex, 0, moved);

    setLocalTasks(reordered);
    if (handleReorderTasks) {
      handleReorderTasks(reordered);
    } else {
      reordered.forEach((t) => handleUpdateTask(t));
    }
  };

  const totalTasksCount = filteredTasks.filter((t) => !t.isCancelled).length;
  const overallProgress =
    totalTasksCount > 0
      ? Math.round(
          filteredTasks.filter((t) => !t.isCancelled).reduce((sum, t) => sum + t.progressPercentage, 0) / totalTasksCount
        )
      : 0;

  const criticalTasksCount = filteredTasks.filter((t) => t.isCriticalPath && !t.isCancelled).length;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title || !newTask.startDate || !newTask.endDate) return;

    const targetProj = projects.find((p) => p.id === newTask.projectId) || projects[0] || { id: 'proj-1', name: 'Maslak Towers Projesi' };

    const start = new Date(newTask.startDate);
    const end = new Date(newTask.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const calculatedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

    if (editingTask) {
      const updated: GanttTask = {
        ...editingTask,
        projectId: targetProj.id,
        projectName: targetProj.name,
        title: newTask.title || editingTask.title,
        tradeCategory: newTask.tradeCategory || editingTask.tradeCategory,
        startDate: newTask.startDate || editingTask.startDate,
        endDate: newTask.endDate || editingTask.endDate,
        durationDays: calculatedDays,
        progressPercentage: Number(newTask.progressPercentage) || editingTask.progressPercentage,
        assignedTeam: newTask.assignedTeam || editingTask.assignedTeam,
        predecessorTaskId: newTask.predecessorTaskId || undefined,
        isCriticalPath: Boolean(newTask.isCriticalPath),
        status:
          (Number(newTask.progressPercentage) || 0) === 100
            ? 'COMPLETED'
            : (Number(newTask.progressPercentage) || 0) > 0
            ? 'IN_PROGRESS'
            : 'NOT_STARTED',
      };
      setLocalTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      handleUpdateTask(updated);
      setEditingTask(null);
    } else {
      const created: GanttTask = {
        id: `gantt-${Date.now()}`,
        projectId: targetProj.id,
        projectName: targetProj.name,
        title: newTask.title,
        tradeCategory: newTask.tradeCategory || 'Kaba Yapı',
        startDate: newTask.startDate,
        endDate: newTask.endDate,
        durationDays: calculatedDays,
        progressPercentage: Number(newTask.progressPercentage) || 0,
        assignedTeam: newTask.assignedTeam || 'Şantiye Ekibi',
        predecessorTaskId: newTask.predecessorTaskId || undefined,
        isCriticalPath: Boolean(newTask.isCriticalPath),
        status:
          (Number(newTask.progressPercentage) || 0) === 100
            ? 'COMPLETED'
            : (Number(newTask.progressPercentage) || 0) > 0
            ? 'IN_PROGRESS'
            : 'NOT_STARTED',
        isCancelled: false,
      };
      setLocalTasks((prev) => [created, ...prev]);
      handleAddTask(created);
    }

    setShowAddTaskModal(false);
  };

  const openEditModal = (t: GanttTask) => {
    setEditingTask(t);
    setNewTask({
      projectId: t.projectId,
      title: t.title,
      tradeCategory: t.tradeCategory,
      startDate: t.startDate,
      endDate: t.endDate,
      durationDays: t.durationDays,
      progressPercentage: t.progressPercentage,
      assignedTeam: t.assignedTeam,
      predecessorTaskId: t.predecessorTaskId || '',
      isCriticalPath: t.isCriticalPath,
      status: t.status,
    });
    setShowAddTaskModal(true);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Şantiye', 'İş Kalemi / Görev', 'Kategori', 'Başlangıç', 'Bitiş', 'Süre (Gün)', 'Tamamlanma %', 'Öncül Görev', 'Kritik Yol (CPM)', 'Sorumlu'];
    const rows = filteredTasks.map((t) => {
      const pred = localTasks.find((p) => p.id === t.predecessorTaskId);
      return [
        t.projectName,
        t.title,
        t.tradeCategory,
        t.startDate,
        t.endDate,
        t.durationDays,
        `%${t.progressPercentage}`,
        pred ? pred.title : 'Yok',
        t.isCriticalPath ? 'Evet (Kritik)' : 'Normal',
        t.assignedTeam,
      ];
    });
    exportToCSV('Gantt_Is_Programi_Raporu', headers, rows);
  };

  // Export PDF
  const handleExportPDF = () => {
    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Şantiye</th>
            <th>İş Kalemi</th>
            <th>Kategori</th>
            <th>Tarih Aralığı</th>
            <th>Süre</th>
            <th>Öncül Görev</th>
            <th>CPM</th>
            <th>Sorumlu Ekip</th>
          </tr>
        </thead>
        <tbody>
          ${filteredTasks
            .map((t) => {
              const pred = localTasks.find((p) => p.id === t.predecessorTaskId);
              return `
            <tr>
              <td>${t.projectName}</td>
              <td><b>${t.title}</b></td>
              <td>${t.tradeCategory}</td>
              <td>${t.startDate} / ${t.endDate}</td>
              <td>${t.durationDays} Gün</td>
              <td>${pred ? pred.title : '-'}</td>
              <td><b style="color: ${t.isCriticalPath ? '#dc2626' : '#475569'};">${t.isCriticalPath ? '🔴 KRİTİK YOL' : 'Normal'}</b></td>
              <td>${t.assignedTeam}</td>
            </tr>
          `;
            })
            .join('')}
        </tbody>
      </table>
    `;
    exportToPDFPrint('Şantiye İş Programı & Gantt Şeması Raporu', htmlTable);
  };

  return (
    <div className={`rounded-3xl border overflow-hidden select-none ${cardBg}`}>
      {/* MODULE HEADER */}
      <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <Calendar className="w-5 h-5 text-sky-500" />
            <span>Yalın Gantt Şeması & CPM İş Programı</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Sadeleştirilmiş görünüm: İş çubuğunu fare ile sağa/sola sürükleyerek tarihleri kaydırın. Detaylar ve işlemler için <b>iş kalemi üzerine tıklayın</b>.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setEditingTask(null);
              setNewTask({
                projectId: projects[0]?.id || 'proj-1',
                title: '',
                tradeCategory: 'Kaba Yapı',
                startDate: '2026-09-01',
                endDate: '2026-09-20',
                durationDays: 20,
                progressPercentage: 0,
                assignedTeam: '',
                predecessorTaskId: '',
                isCriticalPath: false,
                status: 'NOT_STARTED',
              });
              setShowAddTaskModal(true);
            }}
            className="px-3.5 py-2 bg-gradient-to-r from-sky-500 to-sky-600 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5 hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ İş Kalemi Ekle</span>
          </button>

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

      {/* METRICS & OVERALL PROGRESS SUMMARY */}
      <div className={`p-6 border-b grid grid-cols-1 sm:grid-cols-3 gap-4 ${isDarkMode ? 'border-slate-800 bg-slate-900/30' : 'border-slate-200/80 bg-slate-50/50'}`}>
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'} space-y-2`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">Genel Proje İlerlemesi</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className={`text-2xl font-black ${textTitle}`}>%{overallProgress}</span>
            <span className="text-[10px] font-bold text-slate-400">{totalTasksCount} İmalat Adımı</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${overallProgress}%` }} />
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'} space-y-2`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">Kritik Yol (CPM) Zinciri</span>
            <Zap className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-rose-600 dark:text-rose-400">{criticalTasksCount} Kritik Adım</span>
            <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
              Kritik Bağlantı
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Bu adımlar gecikirse şantiye teslimi aksar.</p>
        </div>

        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'} space-y-2`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">Kullanım Bilgisi</span>
            <Eye className="w-4 h-4 text-sky-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className={`text-sm font-black ${textTitle}`}>👉 Tıkla & Detayı Gör</span>
            <span className="text-[10px] font-bold text-sky-500 bg-sky-500/10 px-2 py-0.5 rounded-full border border-sky-500/20">
              Pop-Up Detay
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">İş çubuğuna basarak güncelleme, silme ve detayları görün.</p>
        </div>
      </div>

      {/* FILTER TOOLBAR */}
      <div className={`p-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full md:w-80">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="İş kalemi adı veya taşeron firma ara..."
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

        <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
          >
            <option value="ALL">🌐 Tüm İmalat Kategorileri</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <button
            onClick={() => setShowOnlyCritical(!showOnlyCritical)}
            className={`text-xs font-extrabold px-3 py-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              showOnlyCritical
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-500'
                : isDarkMode
                ? 'border-slate-700 text-slate-400 hover:text-slate-200'
                : 'border-slate-300 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{showOnlyCritical ? 'Tüm Görevleri Göster' : 'Sadece Kritik Yol (CPM)'}</span>
          </button>

          <button
            onClick={() => setShowCancelled(!showCancelled)}
            className={`text-xs font-bold px-3 py-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              showCancelled
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                : isDarkMode
                ? 'border-slate-700 text-slate-400 hover:text-slate-200'
                : 'border-slate-300 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{showCancelled ? 'Silinenleri Gizle' : 'Silinenleri Göster'}</span>
          </button>
        </div>
      </div>

      {/* ULTRA-CLEAN GANTT TIMELINE MATRIX GRID (PURE CHART ONLY) */}
      <div className="overflow-x-auto">
        <div className="min-w-[1000px] p-6 space-y-3">
          {/* TIMELINE CALENDAR HEADER TICKS */}
          <div className="flex items-center text-xs font-extrabold uppercase tracking-wider text-slate-400 pb-3 border-b border-slate-800">
            <div className="flex-1 relative h-6">
              <div className="flex justify-between items-center h-full px-2 text-[10px] font-mono font-bold text-slate-400">
                {timelineTicks.map((tick, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <span className="text-sky-500">{tick.toLocaleDateString('tr-TR', { month: 'short' })}</span>
                    <span>{tick.getDate()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="py-12 text-center text-slate-400 font-semibold text-xs">
              Aramanıza uygun iş programı kalemi bulunamadı.
            </div>
          ) : (
            filteredTasks.map((t, index) => {
              const predecessorTask = localTasks.find((p) => p.id === t.predecessorTaskId);
              const barStyle = getTaskBarStyle(t);
              const isCurrentlyDragging = dragState && dragState.taskId === t.id;

              const activeStartDateStr = isCurrentlyDragging
                ? new Date(dragState.currentStartMs).toISOString().split('T')[0]
                : t.startDate;
              const activeEndDateStr = isCurrentlyDragging
                ? new Date(dragState.currentEndMs).toISOString().split('T')[0]
                : t.endDate;
              const activeDuration = isCurrentlyDragging
                ? Math.ceil((dragState.currentEndMs - dragState.currentStartMs) / (1000 * 60 * 60 * 24))
                : t.durationDays;

              return (
                <div
                  key={t.id}
                  draggable={!dragState}
                  onDragStart={(e) => handleRowDragStart(e, t.id)}
                  onDragOver={(e) => handleRowDragOver(e, t.id)}
                  onDrop={(e) => handleRowDrop(e, t.id)}
                  className={`p-1.5 rounded-2xl border transition-all relative ${
                    dragOverRowId === t.id ? 'border-sky-500 ring-2 ring-sky-500 bg-sky-500/10 scale-[1.01] z-20' : ''
                  } ${
                    t.isCancelled
                      ? 'opacity-40 bg-rose-500/5 border-rose-500/20'
                      : t.isCriticalPath
                      ? 'border-rose-500/40 bg-rose-500/5 dark:bg-rose-950/20'
                      : isDarkMode
                      ? 'border-slate-800 bg-slate-900/40 hover:bg-slate-800/60'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80'
                  }`}
                >
                  {/* TIMELINE MATRIX BAR AREA (DIRECT MOUSE DRAG & CLICK TO OPEN POPUP) */}
                  <div
                    ref={timelineContainerRef}
                    className="w-full relative h-12 border-l border-r border-slate-800/40 bg-slate-900/10 rounded-xl overflow-hidden flex items-center px-1"
                  >
                    {/* TASK BAR */}
                    <div
                      style={{ left: barStyle.left, width: barStyle.width }}
                      onMouseDown={(e) => handleBarMouseDown(e, t, 'MOVE')}
                      onClick={(e) => {
                        if (hasDraggedRef.current || dragState) {
                          e.stopPropagation();
                          e.preventDefault();
                          return;
                        }
                        setSelectedGanttTaskDetail(t);
                      }}
                      className={`absolute h-9 rounded-xl flex items-center justify-between px-3 text-white font-extrabold text-[11px] shadow-lg cursor-grab active:cursor-grabbing transition-shadow group ${
                        isCurrentlyDragging ? 'ring-2 ring-white scale-105 shadow-2xl z-30' : ''
                      } ${
                        t.isCriticalPath
                          ? 'bg-gradient-to-r from-rose-600 to-amber-600 border border-rose-400/50 shadow-rose-500/30'
                          : t.progressPercentage === 100
                          ? 'bg-gradient-to-r from-emerald-600 to-emerald-500'
                          : 'bg-gradient-to-r from-sky-600 to-indigo-600'
                      }`}
                      title="Sürükleyerek tarihleri kaydırın. Tıklayarak detaylı işlemleri ve bağlantıyı görün."
                    >
                      {/* RESIZE LEFT HANDLE */}
                      <div
                        onMouseDown={(e) => handleBarMouseDown(e, t, 'RESIZE_LEFT')}
                        className="absolute left-0 top-0 bottom-0 w-3 bg-white/40 hover:bg-white cursor-w-resize rounded-l-xl opacity-0 group-hover:opacity-100 transition-opacity z-20 flex items-center justify-center"
                        title="Başlangıç Tarihini Kıs/Uzat"
                      >
                        <span className="w-0.5 h-3 bg-slate-900 rounded-full" />
                      </div>

                      {/* PREDECCESSOR CONNECTOR ARROW ON BAR */}
                      {predecessorTask && (
                        <div className="absolute -left-3 top-3 flex items-center text-amber-400 font-black text-xs animate-pulse pointer-events-none">
                          <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}

                      <span className="truncate drop-shadow-sm pr-1 pointer-events-none flex items-center gap-1.5">
                        <span className="opacity-75 font-mono text-[10px]">#{index + 1}</span>
                        <span>{t.title} (%{t.progressPercentage})</span>
                      </span>
                      <span className="text-[10px] font-mono opacity-90 shrink-0 pointer-events-none bg-black/20 px-1.5 py-0.5 rounded-md">
                        {activeDuration}g
                      </span>

                      {/* INNER PROGRESS OVERLAY */}
                      <div
                        className="absolute left-0 top-0 bottom-0 bg-white/20 rounded-xl pointer-events-none"
                        style={{ width: `${t.progressPercentage}%` }}
                      />

                      {/* RESIZE RIGHT HANDLE */}
                      <div
                        onMouseDown={(e) => handleBarMouseDown(e, t, 'RESIZE_RIGHT')}
                        className="absolute right-0 top-0 bottom-0 w-3 bg-white/40 hover:bg-white cursor-e-resize rounded-r-xl opacity-0 group-hover:opacity-100 transition-opacity z-20 flex items-center justify-center"
                        title="Bitiş Tarihini Kıs/Uzat"
                      >
                        <span className="w-0.5 h-3 bg-slate-900 rounded-full" />
                      </div>

                      {/* LIVE DATE TOOLTIP WHILE DRAGGING */}
                      {isCurrentlyDragging && (
                        <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-slate-950 text-white px-3 py-1 rounded-xl text-[10px] font-mono font-black shadow-2xl border border-sky-500 whitespace-nowrap z-40 flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-sky-400" />
                          <span>{activeStartDateStr} ➔ {activeEndDateStr} ({activeDuration} Gün)</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* POPUP MODAL 1: GANTT İŞ KALEMİ DETAY & DÜZENLEME & SİLME POPUPU */}
      {selectedGanttTaskDetail && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-sky-600 flex items-center justify-center text-white font-black shadow-md">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-black text-base ${textTitle}`}>{selectedGanttTaskDetail.title}</h3>
                  <p className={`text-xs ${textSub}`}>{selectedGanttTaskDetail.projectName} • {selectedGanttTaskDetail.tradeCategory}</p>
                </div>
              </div>

              <button onClick={() => setSelectedGanttTaskDetail(null)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-semibold">
              <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'} space-y-2.5`}>
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Tarih Aralığı & Süre:</span>
                  <span className={`font-mono font-bold ${textTitle}`}>
                    📅 {selectedGanttTaskDetail.startDate} ➔ {selectedGanttTaskDetail.endDate} ({selectedGanttTaskDetail.durationDays} Gün)
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Sorumlu Ekip / Taşeron:</span>
                  <span className={`font-bold ${textTitle}`}>👤 {selectedGanttTaskDetail.assignedTeam}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Tamamlanma Yüzdesi:</span>
                  <span className="font-extrabold text-sky-500">%{selectedGanttTaskDetail.progressPercentage}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className={`font-medium ${textSub}`}>Kritik Yol (CPM) Durumu:</span>
                  <span>
                    {selectedGanttTaskDetail.isCriticalPath ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px] font-black">
                        🔴 KRİTİK YOL KALEMİ
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-500/10 text-slate-500 font-bold border border-slate-500/20 text-[10px]">
                        Standart İmalat
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* PREDECESSOR INFORMATION */}
              <div className={`p-4 rounded-2xl border ${isDarkMode ? 'border-sky-500/30 bg-sky-500/10' : 'border-sky-300 bg-sky-50'} space-y-1.5`}>
                <div className="flex items-center gap-1.5 font-extrabold text-sky-600 dark:text-sky-400 text-xs">
                  <Link2 className="w-4 h-4" />
                  <span>Öncül Görev Bağlantısı:</span>
                </div>
                {selectedGanttTaskDetail.predecessorTaskId ? (
                  (() => {
                    const pred = localTasks.find((p) => p.id === selectedGanttTaskDetail.predecessorTaskId);
                    return pred ? (
                      <p className={`text-xs font-extrabold ${textTitle}`}>
                        ➔ {pred.title} ({pred.startDate} - {pred.endDate})
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 italic">Öncül görev silinmiş veya bulunamadı.</p>
                    );
                  })()
                ) : (
                  <p className={`text-xs text-slate-400 font-medium`}>Bu görev bağımsızdır (Öncül ilişkisi tanımlanmamış).</p>
                )}
              </div>

              {/* POPUP ACTION BUTTONS */}
              <div className="pt-3 border-t border-slate-800/40 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {!selectedGanttTaskDetail.isCancelled ? (
                    <button
                      onClick={() => {
                        handleSoftDeleteTask(selectedGanttTaskDetail.id);
                        setSelectedGanttTaskDetail(null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 font-extrabold flex items-center gap-1.5 hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>İş Kalemini Sil</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        handleRestoreTask(selectedGanttTaskDetail.id);
                        setSelectedGanttTaskDetail(null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-extrabold flex items-center gap-1.5 hover:bg-emerald-500/20"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Geri Yükle</span>
                    </button>
                  )}

                  {!selectedGanttTaskDetail.isCancelled && (
                    <button
                      onClick={() => {
                        openEditModal(selectedGanttTaskDetail);
                        setSelectedGanttTaskDetail(null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-extrabold flex items-center gap-1.5 hover:bg-amber-500/20"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Düzenle</span>
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setSelectedGanttTaskDetail(null)}
                  className={`px-5 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: YENİ / DÜZENLE İŞ PROGRAMI KALEMİ */}
      {showAddTaskModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-lg shadow-2xl ${cardBg} max-h-[90vh] flex flex-col`}>
            <div className={`p-6 border-b flex items-center justify-between shrink-0 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-black text-base ${textTitle}`}>
                {editingTask ? '✏️ İş Kalemini & Bağlantısını Düzenle' : '📅 Yeni Gantt İş Programı Kalemi'}
              </h3>
              <button onClick={() => setShowAddTaskModal(false)} className="p-2 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs font-semibold overflow-y-auto flex-1 pb-16">
              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>Şantiye Seçin</label>
                <select
                  value={newTask.projectId}
                  onChange={(e) => setNewTask({ ...newTask, projectId: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${textSub}`}>İş Kalemi / Görev Adı</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: C35 Beton Dökümü & Perde İskele Kurulumu"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border ${inputBg}`}
                />
              </div>

              {/* SEQUENTIAL PREDECESSOR TASK SELECTION */}
              <div className={`p-3 rounded-2xl border ${isDarkMode ? 'border-sky-500/30 bg-sky-500/10' : 'border-sky-300 bg-sky-50'}`}>
                <label className="block mb-1 font-extrabold text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                  <Link2 className="w-4 h-4" />
                  <span>Öncül Görev (Bu İş Hangi Görevden Sonra Gelecek?)</span>
                </label>
                <select
                  value={newTask.predecessorTaskId || ''}
                  onChange={(e) => setNewTask({ ...newTask, predecessorTaskId: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                >
                  <option value="">🔗 Bağımsız Görev (Öncül Yok)</option>
                  {localTasks
                    .filter((t) => !editingTask || t.id !== editingTask.id)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        ➔ {t.title} ({t.startDate} - {t.endDate})
                      </option>
                    ))}
                </select>
                <p className="text-[10px] text-slate-400 font-medium mt-1">
                  Seçilen öncül görevin bitişiyle bu görev zaman çizelgesinde ardışık bağlanacaktır.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Kategori / İmalat Branşı</label>
                  <select
                    value={newTask.tradeCategory}
                    onChange={(e) => setNewTask({ ...newTask, tradeCategory: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Sorumlu Ekip / Taşeron</label>
                  <PartySelectDropdown
                    value={newTask.assignedTeam || ''}
                    onChange={(val) => setNewTask({ ...newTask, assignedTeam: val })}
                    subcontractors={subcontractors}
                    personnel={personnel}
                    placeholder="Sorumlu Taşeron veya Ekip Seçin / Ara..."
                    inputBg={inputBg}
                    textTitle={textTitle}
                    textSub={textSub}
                    isDarkMode={isDarkMode}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Başlangıç Tarihi</label>
                  <input
                    type="date"
                    required
                    value={newTask.startDate}
                    onChange={(e) => setNewTask({ ...newTask, startDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${textSub}`}>Planlanan Bitiş Tarihi</label>
                  <input
                    type="date"
                    required
                    value={newTask.endDate}
                    onChange={(e) => setNewTask({ ...newTask, endDate: e.target.value })}
                    className={`w-full rounded-xl px-3 py-2 border font-bold ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className={`font-bold ${textSub}`}>Tamamlanma Yüzdesi (%{newTask.progressPercentage || 0})</label>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={newTask.progressPercentage || 0}
                  onChange={(e) => setNewTask({ ...newTask, progressPercentage: Number(e.target.value) })}
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>

              <div className={`p-3 rounded-2xl border ${newTask.isCriticalPath ? 'border-rose-500/40 bg-rose-500/10' : isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-slate-50'}`}>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(newTask.isCriticalPath)}
                    onChange={(e) => setNewTask({ ...newTask, isCriticalPath: e.target.checked })}
                    className="w-4 h-4 text-rose-600 rounded accent-rose-600 cursor-pointer"
                  />
                  <div>
                    <div className="font-extrabold text-rose-600 dark:text-rose-400 flex items-center gap-1 text-xs">
                      <Zap className="w-3.5 h-3.5" />
                      <span>Kritik Yol (CPM - Critical Path) Kalemi Olarak İşaretle</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium">Bu görevin gecikmesi tüm şantiye teslim tarihini doğrudan öteler.</p>
                  </div>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddTaskModal(false)} className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  İptal
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 text-white font-extrabold shadow-md">
                  {editingTask ? 'Güncellemeyi Kaydet' : 'İş Kalemini Oluştur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
