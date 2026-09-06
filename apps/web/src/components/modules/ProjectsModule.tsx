'use client';

import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Printer,
  Filter,
  X,
  Building2,
  MapPin,
  DollarSign,
  Edit,
  Trash2,
  RotateCcw,
  TrendingUp,
  Ruler,
  Plus,
  CheckCircle2,
  Zap,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export interface ProjectWorkItem {
  id: string;
  name: string;
  targetQuantity: number;
  completedQuantity: number;
  unit: string;
}

interface ProjectsModuleProps {
  projects?: any[];
  filteredProjects?: any[];
  projectSearchQuery?: string;
  setProjectSearchQuery?: (q: string) => void;
  projectStatusFilter?: string;
  setProjectStatusFilter?: (f: any) => void;
  handleExportProjectsCSV?: () => void;
  handleExportProjectsPDF?: () => void;
  setShowAddProjectModal?: (show: boolean) => void;
  onOpenAddModal?: () => void;
  setEditingProject?: (project: any) => void;
  setShowEditProjectModal?: (show: boolean) => void;
  handleSoftDeleteProject?: (project: any) => void;
  handleRestoreProject?: (project: any) => void;
  handleAddWorkItem?: (projectId: string, item: { name: string; targetQuantity: number; unit: string }) => void;
  handleUpdateWorkItemProgress?: (projectId: string, itemId: string, addedQuantity: number) => void;
  isDarkMode?: boolean;
  cardBg?: string;
  textTitle?: string;
  textSub?: string;
  inputBg?: string;
  badgeCoral?: string;
  badgeGreen?: string;
  badgeRose?: string;
}

export const ProjectsModule: React.FC<ProjectsModuleProps> = ({
  projects = [],
  filteredProjects = [],
  projectSearchQuery = '',
  setProjectSearchQuery = () => {},
  projectStatusFilter = 'ALL',
  setProjectStatusFilter = () => {},
  handleExportProjectsCSV = () => {},
  handleExportProjectsPDF = () => {},
  setShowAddProjectModal,
  onOpenAddModal,
  setEditingProject = () => {},
  setShowEditProjectModal = () => {},
  handleSoftDeleteProject = () => {},
  handleRestoreProject = () => {},
  handleAddWorkItem = () => {},
  handleUpdateWorkItemProgress = () => {},
  isDarkMode = false,
  cardBg = 'bg-white border-slate-200',
  textTitle = 'text-slate-900',
  textSub = 'text-slate-600',
  inputBg = 'bg-slate-50 border-slate-300',
  badgeCoral = '',
  badgeGreen = '',
  badgeRose = '',
}) => {
  const displayProjects = filteredProjects.length > 0 ? filteredProjects : projects;
  // Local state for expanded work items view per project
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  // Modals for adding work item target & progress entry
  const [activeProjectForWorkItem, setActiveProjectForWorkItem] = useState<any>(null);
  const [showAddWorkItemModal, setShowAddWorkItemModal] = useState(false);
  const [newWorkItemData, setNewWorkItemData] = useState({ name: '', targetQuantity: '', unit: 'm³' });

  const [activeItemForProgress, setActiveItemForProgress] = useState<{ projectId: string; item: ProjectWorkItem } | null>(null);
  const [progressInputQuantity, setProgressInputQuantity] = useState('');

  // Calculate total project overall completion %
  const calculateOverallProgress = (workItems?: ProjectWorkItem[]) => {
    if (!workItems || workItems.length === 0) return 0;
    const totalPercentageSum = workItems.reduce((acc, item) => {
      const itemPercent = Math.min(100, (item.completedQuantity / item.targetQuantity) * 100);
      return acc + (isNaN(itemPercent) ? 0 : itemPercent);
    }, 0);
    return Math.round((totalPercentageSum / workItems.length) * 10) / 10;
  };

  const submitNewWorkItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (handleAddWorkItem && activeProjectForWorkItem && newWorkItemData.name && newWorkItemData.targetQuantity) {
      handleAddWorkItem(activeProjectForWorkItem.id, {
        name: newWorkItemData.name,
        targetQuantity: parseFloat(newWorkItemData.targetQuantity) || 0,
        unit: newWorkItemData.unit,
      });
      setShowAddWorkItemModal(false);
      setNewWorkItemData({ name: '', targetQuantity: '', unit: 'm³' });
    }
  };

  const submitProgressEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeItemForProgress && handleUpdateWorkItemProgress && progressInputQuantity) {
      handleUpdateWorkItemProgress(
        activeItemForProgress.projectId,
        activeItemForProgress.item.id,
        parseFloat(progressInputQuantity) || 0
      );
      setActiveItemForProgress(null);
      setProgressInputQuantity('');
    }
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* HEADER */}
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg ${textTitle}`}>
            Şantiyeler, İmalat Metrajları & İlerleme Yüzdesi (%)
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Aktif şantiyeler, hedef imalat metrajları (beton, kalıp, demir, parke) ve günlük ilerleyiş yüzdeleri.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(Boolean(setShowAddProjectModal) || Boolean(onOpenAddModal)) && (
            <button
              onClick={() => {
                if (setShowAddProjectModal) setShowAddProjectModal(true);
                if (onOpenAddModal) onOpenAddModal();
              }}
              className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Şantiye Ekle</span>
            </button>
          )}

          <button
            onClick={handleExportProjectsCSV}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
            }`}
            title="Şantiyeleri Excel (CSV) olarak indir"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>

          <button
            onClick={handleExportProjectsPDF}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
            }`}
            title="Şantiye listesini PDF / Yazıcı çıktısı al"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SEARCH TOOLBAR */}
      <div className={`p-4 border-b flex items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full max-w-md">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Şantiye adı, il/ilçe, adres veya yetkili mimar ile canlı ara..."
            value={projectSearchQuery}
            onChange={(e) => setProjectSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
          />
          {projectSearchQuery && (
            <button
              onClick={() => setProjectSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={projectStatusFilter}
            onChange={(e: any) => setProjectStatusFilter(e.target.value)}
            className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
          >
            <option value="ACTIVE">🟢 Aktif Şantiyeler</option>
            <option value="CANCELLED">🔴 İptal Edilenler / Tamamlananlar</option>
            <option value="ALL">🌐 Tüm Şantiyeler</option>
          </select>
        </div>
      </div>

      {/* PROJECTS GRID */}
      <div className="p-6">
        <div className="grid grid-cols-1 gap-6">
          {filteredProjects.length === 0 ? (
            <div className={`p-12 text-center rounded-3xl border ${cardBg}`}>
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className={`font-bold text-sm ${textTitle}`}>Seçili Filtrelere Uygun Şantiye Bulunamadı</p>
            </div>
          ) : (
            filteredProjects.map((proj) => {
              const workItems: ProjectWorkItem[] = proj.workItems || [];
              const overallPercent = calculateOverallProgress(workItems);
              const isExpanded = expandedProjectId === proj.id;

              return (
                <div
                  key={proj.id}
                  className={`p-6 rounded-3xl border flex flex-col justify-between space-y-4 relative ${cardBg} ${
                    proj.isCancelled ? 'opacity-60 bg-rose-500/5' : ''
                  }`}
                >
                  {/* TOP TITLE BAR */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h4 className={`font-extrabold text-lg ${textTitle}`}>{proj.name}</h4>
                        {proj.isCancelled ? (
                          <span className={badgeRose}>İptal Edildi</span>
                        ) : (
                          <span className={badgeGreen}>Aktif Şantiye</span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-400 font-medium">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#f06e5b]" />
                          <span>{proj.city} / {proj.district} — {proj.fullAddress || proj.address}</span>
                        </div>
                        <span>•</span>
                        <div className="flex items-center gap-1 text-emerald-400 font-bold">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Bütçe: {proj.budget.toLocaleString('tr-TR')} ₺</span>
                        </div>
                      </div>
                    </div>

                    {/* OVERALL PROGRESS BADGE & TOGGLE BUTTON */}
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Genel Tamamlanma</div>
                        <div className="text-xl font-black text-[#f06e5b]">{overallPercent}%</div>
                      </div>

                      <button
                        onClick={() => setExpandedProjectId(isExpanded ? null : proj.id)}
                        className={`p-2 rounded-2xl border font-bold text-xs flex items-center gap-1.5 transition-all ${
                          isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <TrendingUp className="w-4 h-4 text-[#f06e5b]" />
                        <span>Metraj Hedefleri ({workItems.length})</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* OVERALL PROGRESS BAR */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className={textSub}>Genel Şantiye İlerleme Yüzdesi</span>
                      <span className="text-[#f06e5b]">{overallPercent}% Tamamlandı</span>
                    </div>
                    <div className={`w-full h-3 rounded-full overflow-hidden p-0.5 border ${isDarkMode ? 'bg-slate-800/40 border-slate-700/50' : 'bg-slate-200 border-slate-300'}`}>
                      <div
                        className="h-full bg-gradient-to-r from-[#f06e5b] via-amber-500 to-emerald-500 rounded-full transition-all duration-500 shadow-sm shadow-rose-500/30"
                        style={{ width: `${Math.min(100, Math.max(2, overallPercent))}%` }}
                      />
                    </div>
                  </div>

                  {/* EXPANDABLE WORK ITEMS / POZ METRAJ PANEL */}
                  {isExpanded && (
                    <div className={`pt-4 border-t space-y-4 animate-in fade-in ${isDarkMode ? 'border-slate-800/80' : 'border-slate-200'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-[#f06e5b]" />
                          <h5 className={`font-extrabold text-xs uppercase tracking-wider ${textSub}`}>
                            Şantiye İmalat Pozları & Günlük Metraj Girişleri
                          </h5>
                        </div>

                        <button
                          onClick={() => {
                            setActiveProjectForWorkItem(proj);
                            setShowAddWorkItemModal(true);
                          }}
                          className="px-3 py-1.5 bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-md shadow-rose-500/20 hover:opacity-95 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Yeni Metraj Hedefi (Poz) Ekle</span>
                        </button>
                      </div>

                      {workItems.length === 0 ? (
                        <div className={`p-6 text-center text-xs rounded-2xl border ${isDarkMode ? 'text-slate-400 bg-slate-900/30 border-slate-800' : 'text-slate-500 bg-slate-50 border-slate-200'}`}>
                          Bu şantiye için henüz tanımlanmış metraj hedefi (beton, kalıp, demir vb.) bulunmamaktadır.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {workItems.map((item) => {
                            const percent = Math.round(Math.min(100, (item.completedQuantity / item.targetQuantity) * 100) * 10) / 10;
                            return (
                              <div key={item.id} className={`p-4 rounded-2xl border space-y-2.5 ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                                <div className="flex items-center justify-between">
                                  <span className={`font-bold text-xs ${textTitle}`}>{item.name}</span>
                                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${isDarkMode ? 'bg-rose-500/10 text-[#f06e5b] border-rose-500/30' : 'bg-rose-100 text-rose-800 border-rose-300'}`}>
                                    %{percent}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between text-xs">
                                  <span className={`font-semibold ${textSub}`}>
                                    <strong className="text-emerald-500 dark:text-emerald-400 font-extrabold">{item.completedQuantity}</strong> / {item.targetQuantity} {item.unit}
                                  </span>

                                  <button
                                    onClick={() => {
                                      setActiveItemForProgress({ projectId: proj.id, item });
                                    }}
                                    className="px-2.5 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 rounded-xl font-bold text-[11px] flex items-center gap-1 transition-all"
                                  >
                                    <Zap className="w-3 h-3" />
                                    <span>Metraj Gir</span>
                                  </button>
                                </div>

                                <div className={`w-full h-2 rounded-full overflow-hidden p-0.5 border ${isDarkMode ? 'bg-slate-800/40 border-slate-700/50' : 'bg-slate-200 border-slate-300'}`}>
                                  <div
                                    className="h-full bg-gradient-to-r from-[#f06e5b] to-emerald-500 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(100, Math.max(2, percent))}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* BOTTOM ACTION BAR */}
                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">Şantiye Şefi: {proj.siteManagerName || proj.managerName || 'Ahmet Yılmaz'}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingProject(proj);
                          setShowEditProjectModal(true);
                        }}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Şantiyeyi Düzenle"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      {proj.isCancelled ? (
                        <button
                          onClick={() => handleRestoreProject(proj)}
                          className="p-1.5 rounded-xl text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                          title="Geri Yükle"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSoftDeleteProject(proj)}
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
                          title="İptal Et"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL: YENİ METRAJ HEDEFİ (POZ) EKLE */}
      {showAddWorkItemModal && activeProjectForWorkItem && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Ruler className="w-5 h-5 text-[#f06e5b]" />
                <span>Yeni İmalat Metraj Hedefi (Poz) Ekle</span>
              </h3>
              <button onClick={() => setShowAddWorkItemModal(false)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitNewWorkItem} className="p-6 space-y-4 text-xs font-semibold">
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[#f06e5b] font-bold">
                Şantiye: {activeProjectForWorkItem.name}
              </div>

              <div>
                <label className={`block mb-1 ${textSub}`}>İmalat / Poz Adı</label>
                <input
                  type="text"
                  required
                  placeholder="ör: C30/35 Beton Dökümü veya Parke Döşeme"
                  value={newWorkItemData.name}
                  onChange={(e) => setNewWorkItemData({ ...newWorkItemData, name: e.target.value })}
                  className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block mb-1 ${textSub}`}>Hedef Miktar (Metraj)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="530"
                    value={newWorkItemData.targetQuantity}
                    onChange={(e) => setNewWorkItemData({ ...newWorkItemData, targetQuantity: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 ${textSub}`}>Ölçü Birimi</label>
                  <select
                    value={newWorkItemData.unit}
                    onChange={(e) => setNewWorkItemData({ ...newWorkItemData, unit: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  >
                    <option value="m³">m³ (Metreküp)</option>
                    <option value="m²">m² (Metrekare)</option>
                    <option value="Ton">Ton</option>
                    <option value="Adet">Adet</option>
                    <option value="Metretül">Metretül (mt)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setShowAddWorkItemModal(false)}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] text-white rounded-xl shadow-md shadow-rose-500/20"
                >
                  Hedefi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: GÜNLÜK METRAJ GİRİŞİ */}
      {activeItemForProgress && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Zap className="w-5 h-5 text-emerald-400" />
                <span>Günlük Gerçekleşen Metraj Girişi</span>
              </h3>
              <button onClick={() => setActiveItemForProgress(null)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitProgressEntry} className="p-6 space-y-4 text-xs font-semibold">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                <div className="text-emerald-500 dark:text-emerald-400 font-extrabold">{activeItemForProgress.item.name}</div>
                <div className={textSub}>
                  Mevcut Tamamlanan: <strong>{activeItemForProgress.item.completedQuantity}</strong> / {activeItemForProgress.item.targetQuantity} {activeItemForProgress.item.unit}
                </div>
              </div>

              <div>
                <label className={`block mb-1 ${textSub}`}>Bugün Sahada Yapılan Ek Metraj ({activeItemForProgress.item.unit})</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  placeholder="ör: 45"
                  value={progressInputQuantity}
                  onChange={(e) => setProgressInputQuantity(e.target.value)}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-base font-bold font-mono border focus:outline-none ${inputBg}`}
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 font-bold">
                <button
                  type="button"
                  onClick={() => setActiveItemForProgress(null)}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Metrajı Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
