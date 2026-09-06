'use client';

import React from 'react';
import {
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Package,
  Building2,
  FileText,
  Users,
  Ruler,
  Layers,
} from 'lucide-react';

interface TopMetricsProps {
  activeTab?: string;
  filteredTasksCount: number;
  completedTasksCount: number;
  carriedOverTasksCount: number;
  autoCarryoverEnabled: boolean;
  pendingRequestsCount: number;
  filteredProjectsCount: number;
  dailyReportsCount?: number;
  personnelCount?: number;
  quantitiesCount?: number;
  materialsCount?: number;
  cardBg: string;
  textTitle: string;
  textSub: string;
}

export const TopMetrics: React.FC<TopMetricsProps> = ({
  activeTab = 'dashboard',
  filteredTasksCount,
  completedTasksCount,
  carriedOverTasksCount,
  autoCarryoverEnabled,
  pendingRequestsCount,
  filteredProjectsCount,
  dailyReportsCount = 0,
  personnelCount = 0,
  quantitiesCount = 0,
  materialsCount = 0,
  cardBg,
  textTitle,
  textSub,
}) => {
  let cards = [
    {
      title: 'Seçili Gün Görevleri',
      icon: <CheckCircle2 className="w-4 h-4 text-[#f06e5b]" />,
      value: `${filteredTasksCount} Görev`,
      sub: (
        <div className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-2">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>{completedTasksCount} Tamamlandı</span>
        </div>
      ),
    },
    {
      title: 'Devreden İşler',
      icon: <ArrowRight className="w-4 h-4 text-amber-500" />,
      value: `${carriedOverTasksCount} İş`,
      sub: (
        <div className={`text-xs font-bold mt-2 ${autoCarryoverEnabled ? 'text-amber-500' : 'text-slate-400'}`}>
          {autoCarryoverEnabled ? 'Geçmişten Aktarıldı' : 'Otomatik Devir Kapalı'}
        </div>
      ),
    },
    {
      title: 'Bekleyen Malzeme Talebi',
      icon: <Package className="w-4 h-4 text-amber-500" />,
      value: `${pendingRequestsCount} Adet`,
      sub: <div className="text-xs text-amber-500 font-bold mt-2">Merkez Onayı Bekliyor</div>,
    },
    {
      title: 'Şantiye Sayısı',
      icon: <Building2 className="w-4 h-4 text-emerald-500" />,
      value: `${filteredProjectsCount} Proje`,
      sub: <div className="text-xs text-emerald-600 font-bold mt-2">Aktif Sahalar</div>,
    },
  ];

  if (activeTab === 'daily') {
    cards = [
      {
        title: 'Günlük Rapor Kaydı',
        icon: <FileText className="w-4 h-4 text-[#f06e5b]" />,
        value: `${dailyReportsCount} Rapor`,
        sub: <div className="text-xs text-emerald-500 font-bold mt-2">Saha Günlük Girdileri</div>,
      },
      {
        title: 'Sahadaki Personel',
        icon: <Users className="w-4 h-4 text-purple-400" />,
        value: `${personnelCount} Çalışan`,
        sub: <div className="text-xs text-purple-400 font-bold mt-2">Aktif Usta & İşçi Cadrosu</div>,
      },
      {
        title: 'Bekleyen Malzeme Talebi',
        icon: <Package className="w-4 h-4 text-amber-500" />,
        value: `${pendingRequestsCount} Adet`,
        sub: <div className="text-xs text-amber-500 font-bold mt-2">Şantiye İhtiyacı</div>,
      },
      {
        title: 'Raporlu Şantiyeler',
        icon: <Building2 className="w-4 h-4 text-emerald-500" />,
        value: `${filteredProjectsCount} Proje`,
        sub: <div className="text-xs text-emerald-600 font-bold mt-2">Aktif Sahalar</div>,
      },
    ];
  } else if (activeTab === 'personnel') {
    cards = [
      {
        title: 'Toplam Saha Personeli',
        icon: <Users className="w-4 h-4 text-purple-400" />,
        value: `${personnelCount} Personel`,
        sub: <div className="text-xs text-purple-400 font-bold mt-2">Kayıtlı Saha Kadrosu</div>,
      },
      {
        title: 'Görevli Şantiyeler',
        icon: <Building2 className="w-4 h-4 text-emerald-500" />,
        value: `${filteredProjectsCount} Proje`,
        sub: <div className="text-xs text-emerald-500 font-bold mt-2">Dağıtılan Sahalar</div>,
      },
      {
        title: 'Atanan Görevler',
        icon: <CheckCircle2 className="w-4 h-4 text-[#f06e5b]" />,
        value: `${filteredTasksCount} Görev`,
        sub: <div className="text-xs text-emerald-600 font-bold mt-2">{completedTasksCount} Tamamlanan</div>,
      },
      {
        title: 'Devreden İmalatlar',
        icon: <ArrowRight className="w-4 h-4 text-amber-500" />,
        value: `${carriedOverTasksCount} İş`,
        sub: <div className="text-xs text-amber-500 font-bold mt-2">Geçmişten Aktarıldı</div>,
      },
    ];
  } else if (activeTab === 'quantities') {
    cards = [
      {
        title: 'Toplam Poz & Metraj',
        icon: <Ruler className="w-4 h-4 text-cyan-400" />,
        value: `${quantitiesCount || 8} Poz`,
        sub: <div className="text-xs text-cyan-400 font-bold mt-2">Tanımlı İş Kalemleri</div>,
      },
      {
        title: 'Tamamlanan İşler',
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
        value: `${completedTasksCount} Görev`,
        sub: <div className="text-xs text-emerald-500 font-bold mt-2">Metrajı Tamamlandı</div>,
      },
      {
        title: 'Devreden İmalatlar',
        icon: <ArrowRight className="w-4 h-4 text-amber-500" />,
        value: `${carriedOverTasksCount} İş`,
        sub: <div className="text-xs text-amber-500 font-bold mt-2">Geciken Pozlar</div>,
      },
      {
        title: 'Şantiye Sayısı',
        icon: <Building2 className="w-4 h-4 text-purple-400" />,
        value: `${filteredProjectsCount} Proje`,
        sub: <div className="text-xs text-purple-400 font-bold mt-2">Metraj Sahaları</div>,
      },
    ];
  } else if (activeTab === 'materials') {
    cards = [
      {
        title: 'Bekleyen Malzeme Talebi',
        icon: <Package className="w-4 h-4 text-amber-500" />,
        value: `${pendingRequestsCount} Adet`,
        sub: <div className="text-xs text-amber-500 font-bold mt-2">Merkez Onayı Bekliyor</div>,
      },
      {
        title: 'Stok Kalemleri',
        icon: <Layers className="w-4 h-4 text-cyan-400" />,
        value: `${materialsCount || 12} Çeşit`,
        sub: <div className="text-xs text-cyan-400 font-bold mt-2">Depo & Saha Stoğu</div>,
      },
      {
        title: 'Talep Yapan Sahalar',
        icon: <Building2 className="w-4 h-4 text-emerald-500" />,
        value: `${filteredProjectsCount} Proje`,
        sub: <div className="text-xs text-emerald-500 font-bold mt-2">Aktif Şantiyeler</div>,
      },
      {
        title: 'Süreçteki Talepler',
        icon: <ArrowRight className="w-4 h-4 text-[#f06e5b]" />,
        value: `${carriedOverTasksCount} Talep`,
        sub: <div className="text-xs text-[#f06e5b] font-bold mt-2">Tedarik Aşamasında</div>,
      },
    ];
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <div key={index} className={`p-6 rounded-3xl border ${cardBg}`}>
          <div className={`flex items-center justify-between text-xs font-bold ${textSub}`}>
            <span>{card.title}</span>
            {card.icon}
          </div>
          <div className={`text-3xl font-black mt-2 ${textTitle}`}>
            {card.value}
          </div>
          {card.sub}
        </div>
      ))}
    </div>
  );
};

