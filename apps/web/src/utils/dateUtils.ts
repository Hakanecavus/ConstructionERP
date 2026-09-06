/**
 * Utility functions for Date Formatting, Dynamic Calendar Grid,
 * Working Hours & Overtime Calculations.
 */

export const getTodayIsoString = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDateTimeTR = (dateStr: string): string => {
  if (!dateStr) return '-';
  const cleanStr = dateStr.replace('T', ' ');
  const parts = cleanStr.split(' ');
  const datePart = parts[0];
  const timePart = parts[1] || '';

  if (datePart && datePart.includes('-')) {
    const [year, month, day] = datePart.split('-');
    if (year && month && day) {
      const formattedDate = `${day}.${month}.${year}`;
      return timePart ? `${formattedDate} ${timePart.slice(0, 5)}` : formattedDate;
    }
  }
  return dateStr;
};

export const calculateWorkedHours = (checkIn: string, checkOut: string, status: string): number => {
  if (status === 'LEAVE' || status === 'ABSENT') return 0;

  if (checkIn && checkOut && checkIn !== '-' && checkOut !== '-') {
    const [inH, inM] = checkIn.split(':').map(Number);
    const [outH, outM] = checkOut.split(':').map(Number);
    if (!isNaN(inH) && !isNaN(outH)) {
      let diffMinutes = (outH * 60 + (outM || 0)) - (inH * 60 + (inM || 0));
      if (diffMinutes < 0) diffMinutes += 24 * 60;

      let hours = diffMinutes / 60;
      if (hours > 5) hours -= 1; // 1 hr lunch break deduction
      return Math.max(0, Math.round(hours * 10) / 10);
    }
  }

  if (status === 'FULL_DAY') return 8;
  if (status === 'HALF_DAY') return 4;
  if (status === 'OVERTIME') return 10;
  return 0;
};

export const getDynamicWeekDays = (centerDateStr: string) => {
  const center = new Date(centerDateStr);
  const result = [];
  for (let offset = -3; offset <= 3; offset++) {
    const d = new Date(center);
    d.setDate(d.getDate() + offset);
    const isoStr = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('tr-TR', { weekday: 'short' });
    const dayMonth = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
    result.push({
      isoStr,
      label: `${dayMonth} ${dayName}`,
      isToday: isoStr === getTodayIsoString(),
    });
  }
  return result;
};

export const renderCustomCalendarDays = (calendarViewDate: Date) => {
  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();

  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells = [];

  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const pDay = prevMonthDays - i;
    cells.push({ dayNum: pDay, isCurrentMonth: false, isoStr: '', isOutside: true });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    const isoStr = `${year}-${mStr}-${dStr}`;
    cells.push({ dayNum: d, isCurrentMonth: true, isoStr, isOutside: false });
  }

  const remaining = (7 - (cells.length % 7)) % 7;
  for (let n = 1; n <= remaining; n++) {
    cells.push({ dayNum: n, isCurrentMonth: false, isoStr: '', isOutside: true });
  }

  return cells;
};
