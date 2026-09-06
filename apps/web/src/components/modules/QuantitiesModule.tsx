'use client';

import React, { useState, useEffect } from 'react';
import {
  Ruler,
  TrendingUp,
  Filter,
  X,
  Plus,
  Zap,
  CheckCircle2,
  Building2,
  FileSpreadsheet,
  Printer,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ProjectWorkItem } from './ProjectsModule';

interface QuantitiesModuleProps {
  projects: any[];
  selectedProjectId: string;
  setSelectedProjectId?: (id: string) => void;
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

export const QuantitiesModule: React.FC<QuantitiesModuleProps> = ({
  projects,
  selectedProjectId,
  setSelectedProjectId = () => {},
  handleAddWorkItem,
  handleUpdateWorkItemProgress,
  isDarkMode = false,
  cardBg = 'bg-white border-slate-200',
  textTitle = 'text-slate-900',
  textSub = 'text-slate-600',
  inputBg,
  badgeCoral,
  badgeGreen,
  badgeRose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProjectForNewItem, setSelectedProjectForNewItem] = useState(projects[0]?.id || 'proj-1');
  const [newItemData, setNewItemData] = useState({ name: '', targetQuantity: '', unit: 'm³' });

  const [activeItemForProgress, setActiveItemForProgress] = useState<{ projectId: string; item: ProjectWorkItem } | null>(null);
  const [addedQuantityInput, setAddedQuantityInput] = useState('');

  useEffect(() => {
    if (showAddModal) {
      setNewItemData({ name: '', targetQuantity: '', unit: 'm³' });
    }
  }, [showAddModal]);

  useEffect(() => {
    if (activeItemForProgress) {
      setAddedQuantityInput('');
    }
  }, [activeItemForProgress]);

  // Expand / Collapse state for project work items (Default: Closed)
  const [expandedProjectIds, setExpandedProjectIds] = useState<string[]>([]);

  const toggleProjectExpand = (projId: string) => {
    if (expandedProjectIds.includes(projId)) {
      setExpandedProjectIds(expandedProjectIds.filter((id) => id !== projId));
    } else {
      setExpandedProjectIds([...expandedProjectIds, projId]);
    }
  };

  const activeProjects = projects.filter((p) => !p.isCancelled && (selectedProjectId === 'ALL' || p.id === selectedProjectId));

  const submitNewWorkItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (handleAddWorkItem && newItemData.name && newItemData.targetQuantity) {
      handleAddWorkItem(selectedProjectForNewItem, {
        name: newItemData.name,
        targetQuantity: parseFloat(newItemData.targetQuantity) || 0,
        unit: newItemData.unit,
      });
      setShowAddModal(false);
      setNewItemData({ name: '', targetQuantity: '', unit: 'm³' });
    }
  };

  const submitProgress = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeItemForProgress && handleUpdateWorkItemProgress && addedQuantityInput) {
      handleUpdateWorkItemProgress(
        activeItemForProgress.projectId,
        activeItemForProgress.item.id,
        parseFloat(addedQuantityInput) || 0
      );
      setActiveItemForProgress(null);
      setAddedQuantityInput('');
    }
  };

  const exportToCSV = () => {
    let csvContent = '\uFEFF';
    csvContent += 'Şantiye Adı;İmalat/Poz Adı;Tamamlanan Miktar;Hedef Miktar;Birim;İlerleme (%)\n';

    activeProjects.forEach((proj) => {
      const workItems = proj.workItems || [];
      workItems.forEach((wi: any) => {
        const percent = Math.round(Math.min(100, (wi.completedQuantity / wi.targetQuantity) * 100) * 10) / 10;
        csvContent += `"${proj.name}";"${wi.name}";"${wi.completedQuantity}";"${wi.targetQuantity}";"${wi.unit}";"%${percent}"\n`;
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Saha_Metraj_Ilerleme_Raporu_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    window.print();
  };

  return (
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      {/* HEADER */}
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div>
          <h3 className={`font-extrabold text-lg flex items-center gap-2 ${textTitle}`}>
            <Ruler className="w-5 h-5 text-emerald-400" />
            <span>Saha Metraj Girişi & İmalat İlerleme Takibi</span>
          </h3>
          <p className={`text-xs mt-0.5 ${textSub}`}>
            Şantiye şefleri için maliyet rakamlarını içermeyen, sadece fiziki metraj ve günlük imalat ilerleme giriş paneli.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 bg-gradient-to-r from-[#f06e5b] to-[#e85442] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Yeni Poz / Metraj Hedefi Ekle</span>
          </button>

          <button
            onClick={exportToCSV}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
            }`}
            title="Metraj cetvelini Excel (CSV) olarak indir"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>

          <button
            onClick={exportToPDF}
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-rose-400 hover:bg-slate-700' : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
            }`}
            title="Metraj icmalini PDF / Yazıcı çıktısı al"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* FILTER TOOLBAR */}
      <div className={`p-4 border-b flex items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
        <div className="relative w-full max-w-md">
          <Filter className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="İmalat adı, poz veya şantiye ile canlı ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 border focus:outline-none ${inputBg}`}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className={`text-xs font-bold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${inputBg}`}
          >
            <option value="ALL">🌐 Tüm Şantiyeler</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                🏗️ {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* WORK ITEMS BY PROJECT */}
      <div className="p-6 space-y-8">
        {activeProjects.map((proj) => {
          const workItems: ProjectWorkItem[] = (proj.workItems || []).filter((wi: any) =>
            wi.name.toLowerCase().includes(searchQuery.toLowerCase())
          );

          let projSum = 0;
          workItems.forEach((wi) => {
            const p = Math.min(100, (wi.completedQuantity / wi.targetQuantity) * 100);
            projSum += isNaN(p) ? 0 : p;
          });
          const avgPercent = workItems.length > 0 ? Math.round((projSum / workItems.length) * 10) / 10 : 0;

          const isExpanded = expandedProjectIds.includes(proj.id);

          return (
            <div key={proj.id} className="space-y-4">
              <div
                onClick={() => toggleProjectExpand(proj.id)}
                className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                  isDarkMode ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-5 h-5 text-[#f06e5b]" />
                  <div>
                    <h4 className={`font-black text-base ${textTitle}`}>{proj.name}</h4>
                    <span className="text-xs text-slate-400">({proj.city} / {proj.district})</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className={`flex items-center gap-2 text-xs font-bold ${textSub}`}>
                    <span>Genel İlerleme:</span>
                    <span className="text-[#f06e5b] text-base font-black">%{avgPercent}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleProjectExpand(proj.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                      isExpanded
                        ? 'bg-[#f06e5b] text-white border-[#f06e5b] shadow-md'
                        : isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>{isExpanded ? 'Kapat' : 'Poz Detaylarını Gör'}</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4 text-[#f06e5b]" />}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="pt-2 animate-in fade-in space-y-4">
                  {workItems.length === 0 ? (
                    <div className={`p-6 text-center text-xs rounded-2xl border ${isDarkMode ? 'text-slate-400 bg-slate-900/30 border-slate-800' : 'text-slate-500 bg-slate-50 border-slate-200'}`}>
                      Bu şantiye için aranan poz bulunamadı.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {workItems.map((item) => {
                        const percent = Math.round(Math.min(100, (item.completedQuantity / item.targetQuantity) * 100) * 10) / 10;
                        return (
                          <div key={item.id} className={`p-5 rounded-2xl border space-y-3 relative ${isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200/80'}`}>
                            <div className="flex items-center justify-between">
                              <span className={`font-extrabold text-sm ${textTitle}`}>{item.name}</span>
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-500/10 text-[#f06e5b] border border-rose-500/30">
                                %{percent}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className={textSub}>Tamamlanan / Hedef:</span>
                                <span className="font-extrabold text-emerald-500 dark:text-emerald-400">
                                  {item.completedQuantity} / {item.targetQuantity} {item.unit}
                                </span>
                              </div>

                              <div className="w-full h-2.5 bg-slate-800/40 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
                                <div
                                  className="h-full bg-gradient-to-r from-[#f06e5b] to-emerald-500 rounded-full transition-all duration-300"
                                  style={{ width: `${Math.min(100, Math.max(3, percent))}%` }}
                                />
                              </div>
                            </div>

                            <div className="pt-2">
                              <button
                                onClick={() => setActiveItemForProgress({ projectId: proj.id, item })}
                                className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-all"
                              >
                                <Zap className="w-3.5 h-3.5" />
                                <span>Günlük Metraj Girişi Yap</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL: YENİ METRAJ HEDEFİ EKLE */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`rounded-3xl border w-full max-w-md overflow-hidden shadow-2xl ${cardBg}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-200/80'}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${textTitle}`}>
                <Ruler className="w-5 h-5 text-[#f06e5b]" />
                <span>Yeni Poz / Metraj Hedefi Ekle</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className={textSub}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitNewWorkItem} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className={`block mb-1 ${textSub}`}>Hangi Şantiye İçin?</label>
                <select
                  value={selectedProjectForNewItem}
                  onChange={(e) => setSelectedProjectForNewItem(e.target.value)}
                  className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      🏗️ {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-1 ${textSub}`}>İmalat / Poz Adı</label>
                <input
                  type="text"
                  required
                  placeholder="ör: C30/35 Beton Dökümü veya Parke Döşeme"
                  value={newItemData.name}
                  onChange={(e) => setNewItemData({ ...newItemData, name: e.target.value })}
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
                    value={newItemData.targetQuantity}
                    onChange={(e) => setNewItemData({ ...newItemData, targetQuantity: e.target.value })}
                    className={`w-full rounded-xl px-3.5 py-2.5 border focus:outline-none ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 ${textSub}`}>Ölçü Birimi</label>
                  <select
                    value={newItemData.unit}
                    onChange={(e) => setNewItemData({ ...newItemData, unit: e.target.value })}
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
                  onClick={() => setShowAddModal(false)}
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
                  Pozu Kaydet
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

            <form onSubmit={submitProgress} className="p-6 space-y-4 text-xs font-semibold">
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
                  value={addedQuantityInput}
                  onChange={(e) => setAddedQuantityInput(e.target.value)}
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
