'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ThemeTokens {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  // Core Surface & Border Classes
  cardBg: string;
  cardBgSubtle: string;
  modalBg: string;
  inputBg: string;
  tableHeaderBg: string;
  tableRowHover: string;
  // Typography Classes
  textTitle: string;
  textSub: string;
  textMuted: string;
  // Status Badges
  badgeCoral: string;
  badgeGreen: string;
  badgeRose: string;
  badgeSky: string;
  badgeAmber: string;
}

const defaultTokens: ThemeTokens = {
  isDarkMode: false,
  toggleDarkMode: () => {},
  cardBg: 'bg-white border-slate-200 text-slate-900',
  cardBgSubtle: 'bg-slate-50 border-slate-200 text-slate-900',
  modalBg: 'bg-white border-slate-200 text-slate-900',
  inputBg: 'bg-white border-slate-300 text-slate-900 placeholder-slate-400',
  tableHeaderBg: 'border-slate-200 text-slate-700 bg-slate-100',
  tableRowHover: 'hover:bg-slate-50',
  textTitle: 'text-slate-900 dark:text-slate-100',
  textSub: 'text-slate-600 dark:text-slate-400',
  textMuted: 'text-slate-400 dark:text-slate-500',
  badgeCoral: 'bg-rose-500/10 text-[#f06e5b] border border-rose-500/30 font-bold',
  badgeGreen: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-bold',
  badgeRose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 font-bold',
  badgeSky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 font-bold',
  badgeAmber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold',
};

const ThemeContext = createContext<ThemeTokens>(defaultTokens);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    localStorage.setItem('theme', nextMode ? 'dark' : 'light');
    if (nextMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const theme: ThemeTokens = {
    isDarkMode,
    toggleDarkMode,
    cardBg: isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900',
    cardBgSubtle: isDarkMode ? 'bg-slate-900/60 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800',
    modalBg: isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900',
    inputBg: isDarkMode
      ? 'bg-slate-900/80 border-slate-700 text-slate-100 placeholder-slate-500'
      : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400',
    tableHeaderBg: isDarkMode ? 'border-slate-800 text-slate-400 bg-slate-900/50' : 'border-slate-200 text-slate-700 bg-slate-100',
    tableRowHover: isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50',
    textTitle: isDarkMode ? 'text-slate-100' : 'text-slate-900',
    textSub: isDarkMode ? 'text-slate-400' : 'text-slate-600',
    textMuted: isDarkMode ? 'text-slate-500' : 'text-slate-500',
    badgeCoral: 'bg-rose-500/10 text-[#f06e5b] border border-rose-500/30 font-bold',
    badgeGreen: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-bold',
    badgeRose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 font-bold',
    badgeSky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 font-bold',
    badgeAmber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold',
  };

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
