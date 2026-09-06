'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, X, Building2, User } from 'lucide-react';

export interface PartySelectOption {
  id: string;
  name: string;
  subtitle: string;
  type: 'SUB' | 'PER';
  icon: string;
}

export interface PartySelectDropdownProps {
  value: string;
  onChange: (val: string) => void;
  subcontractors?: any[];
  personnel?: any[];
  placeholder?: string;
  inputBg?: string;
  textTitle?: string;
  textSub?: string;
  isDarkMode?: boolean;
}

export const PartySelectDropdown: React.FC<PartySelectDropdownProps> = ({
  value,
  onChange,
  subcontractors = [],
  personnel = [],
  placeholder = 'Sorumlu Taşeron veya Personel Seçin / Ara...',
  inputBg = 'bg-slate-800',
  textTitle = 'text-slate-100',
  textSub = 'text-slate-400',
  isDarkMode = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'SUB' | 'PER'>('ALL');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getSubData = () => {
    if (subcontractors && subcontractors.length > 0) return subcontractors;
    if (typeof window !== 'undefined') {
      try {
        const savedContracts = localStorage.getItem('erp_subcontractor_contracts');
        if (savedContracts) {
          const parsed = JSON.parse(savedContracts);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
        const savedSubs = localStorage.getItem('erp_subcontractors');
        if (savedSubs) {
          const parsed = JSON.parse(savedSubs);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (e) {}
    }
    return [];
  };

  const getPerData = () => {
    if (personnel && personnel.length > 0) return personnel;
    if (typeof window !== 'undefined') {
      try {
        const savedPersonnel = localStorage.getItem('erp_tenant_personnel');
        if (savedPersonnel) {
          const parsed = JSON.parse(savedPersonnel);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
        const savedUsers = localStorage.getItem('erp_tenant_users');
        if (savedUsers) {
          const parsed = JSON.parse(savedUsers);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (e) {}
    }
    return [];
  };

  const subData = getSubData();
  const perData = getPerData();

  const subOpts: PartySelectOption[] = subData.map((c: any) => {
    const nameStr = typeof c === 'string' ? c : (c.subcontractorName || c.name || c.companyName || 'Taşeron Firma');
    const subStr = typeof c === 'string' ? 'Taşeron Firma' : (c.trade || c.subtitle || c.specialty || 'Taşeron Sözleşmeli Firma');
    return {
      id: `sub-${c.id || nameStr}`,
      name: nameStr,
      subtitle: subStr,
      type: 'SUB',
      icon: '🏢',
    };
  });

  const perOpts: PartySelectOption[] = perData.map((p: any) => {
    const nameStr = typeof p === 'string' ? p : (p.fullName || p.name || 'Saha Personeli');
    const subStr = typeof p === 'string' ? 'Saha Personeli' : (p.groupRole || p.roleTitle || p.trade || p.duty || p.role || 'Saha Personeli');
    return {
      id: `per-${p.id || nameStr}`,
      name: nameStr,
      subtitle: subStr,
      type: 'PER',
      icon: '👤',
    };
  });

  const allOptions = [...subOpts, ...perOpts];

  const filtered = allOptions.filter((opt) => {
    const matchType = filterType === 'ALL' || (filterType === 'SUB' && opt.type === 'SUB') || (filterType === 'PER' && opt.type === 'PER');
    const q = searchQuery.toLowerCase().trim();
    const matchQuery = !q || opt.name.toLowerCase().includes(q) || opt.subtitle.toLowerCase().includes(q);
    return matchType && matchQuery;
  });

  const selectedOpt = allOptions.find((o) => o.name === value || `${o.name} (${o.subtitle})` === value || value.includes(o.name));

  return (
    <div ref={dropdownRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full text-left rounded-xl px-3 py-2 border font-semibold flex items-center justify-between transition-all ${inputBg} ${
          isOpen ? 'ring-2 ring-indigo-500/50 border-indigo-500' : ''
        }`}
      >
        <div className="flex items-center gap-2 overflow-hidden truncate">
          <span className="text-base shrink-0">{selectedOpt ? selectedOpt.icon : (value ? '📌' : '🔍')}</span>
          <div className="truncate">
            <span className={`block text-xs font-extrabold truncate ${value ? textTitle : textSub}`}>
              {value || placeholder}
            </span>
            {selectedOpt && (
              <span className="block text-[10px] text-indigo-400 font-bold leading-none mt-0.5 truncate">
                {selectedOpt.type === 'SUB' ? '🏢 Taşeron Firma' : '👤 Saha Personeli'} • {selectedOpt.subtitle}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-2">
          {value && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className={`p-1 rounded-full transition-colors ${isDarkMode ? 'hover:bg-slate-700/50 text-slate-400 hover:text-white' : 'hover:bg-slate-200 text-slate-500 hover:text-slate-900'}`}
              title="Temizle"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div
          className={`absolute right-0 top-full mt-1.5 w-full min-w-[280px] sm:min-w-[320px] max-w-[380px] z-50 rounded-2xl border shadow-2xl p-3 space-y-2.5 ${
            isDarkMode ? 'bg-slate-900 border-slate-700/90 text-white' : 'bg-white border-slate-300 text-slate-900'
          }`}
        >
          {/* SEARCH BAR */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              autoFocus
              placeholder="Firma adı, usta veya branş ile canlı ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    onChange(searchQuery.trim());
                    setIsOpen(false);
                    setSearchQuery('');
                  }
                }
              }}
              className={`w-full rounded-xl pl-8 pr-3 py-1.5 text-xs font-medium border focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
                isDarkMode ? 'bg-slate-950/80 border-slate-800 text-white placeholder:text-slate-500' : 'bg-slate-100 border-slate-200 text-slate-900 placeholder:text-slate-400'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* CATEGORY TABS */}
          <div className="flex items-center gap-1.5 pb-1.5 border-b border-slate-800/40 shrink-0 overflow-x-auto whitespace-nowrap custom-scrollbar">
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ${
                filterType === 'ALL'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : isDarkMode
                  ? 'bg-slate-800 text-slate-400 hover:text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              Tümü ({allOptions.length})
            </button>

            <button
              type="button"
              onClick={() => setFilterType('SUB')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 ${
                filterType === 'SUB'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : isDarkMode
                  ? 'bg-slate-800 text-slate-400 hover:text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🏢 Taşeronlar</span>
              <span className="opacity-75">({subOpts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterType('PER')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 ${
                filterType === 'PER'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : isDarkMode
                  ? 'bg-slate-800 text-slate-400 hover:text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>👤 Personeller</span>
              <span className="opacity-75">({perOpts.length})</span>
            </button>
          </div>

          {/* LIST ITEMS */}
          <div className="max-h-52 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {filtered.map((item) => {
              const isSelected = value === item.name || value.includes(item.name);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChange(item.name);
                    setIsOpen(false);
                    setSearchQuery('');
                  }}
                  className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 font-bold'
                      : isDarkMode
                      ? 'hover:bg-slate-800/80 text-slate-200'
                      : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <span className="text-sm shrink-0">{item.icon}</span>
                    <div className="truncate">
                      <div className="font-extrabold truncate">{item.name}</div>
                      <div className="text-[10px] text-slate-400 font-semibold truncate">
                        {item.type === 'SUB' ? 'Taşeron Firma' : 'Saha Personeli'} • {item.subtitle}
                      </div>
                    </div>
                  </div>

                  {isSelected && <Check className="w-4 h-4 text-indigo-400 shrink-0 ml-2" />}
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="py-3 px-2 text-center text-xs text-slate-400">
                <p>{allOptions.length === 0 ? 'Sistemde henüz kayıtlı taşeron veya personel bulunmuyor.' : 'Aramaya uygun kayıt bulunamadı.'}</p>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(searchQuery.trim());
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className="mt-2 text-xs font-bold text-indigo-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>➕ Metin olarak yaz ve seç: "{searchQuery}"</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
