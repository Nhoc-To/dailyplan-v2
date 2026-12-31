import { useState, useEffect, useCallback, useMemo } from 'react';
import { WeekInfo } from '../types/domain';
import { getWeekInfoByOffset, shiftCalendarDate, formatDateToISO } from '../utils/dateUtils';

export function useWeekNavigation(
  customWeek1StartDate?: string,
  semesterName?: string,
  weekDisplayMode: 'iso' | 'semester' | 'both' = 'both',
  lastWeek?: number
) {
  const [today, setToday] = useState(() => formatDateToISO(new Date()));
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const refresh = () => setToday(formatDateToISO(new Date()));
    const timer = window.setTimeout(refresh, midnight.getTime() - now.getTime() + 100);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [today]);
  // Follow the clock only in Today mode. A date picked explicitly stays put after midnight.
  const [selection, setSelection] = useState<string>();
  const selectedDateStr = selection ?? today;
  const weekInfo: WeekInfo = useMemo(() => getWeekInfoByOffset(new Date(selectedDateStr), 0,
    customWeek1StartDate, semesterName, weekDisplayMode, lastWeek),
    [today, selectedDateStr, customWeek1StartDate, semesterName, weekDisplayMode, lastWeek]);

  const moveWeek = useCallback((direction: number) => {
    setSelection(date => shiftCalendarDate(date ?? today, 'week', direction));
  }, [today]);
  const handlePrevWeek = useCallback(() => moveWeek(-1), [moveWeek]);
  const handleNextWeek = useCallback(() => moveWeek(1), [moveWeek]);
  const handleCurrentWeek = useCallback(() => {
    setToday(formatDateToISO(new Date()));
    setSelection(undefined);
  }, []);

  return {
    today, selectedDateStr, weekInfo, handlePrevWeek, handleNextWeek, handleCurrentWeek,
    handleSelectDate: setSelection,
  };
}
