import { GridTask, DayType } from '../types/domain';
import { getISOWeeksInYear } from './dateUtils';
import { DAY_NAMES, parseTimeToMinutes } from './productivityTypes';

export interface DayRankingItem {
  dayType: DayType;
  dayName: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  scheduledHours: number;
  rank: number;
  isBestDay: boolean;
  isBottleneck: boolean;
}

export interface WeekComparisonItem {
  weekNumber: number;
  year: number;
  label: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  totalHours: number;
  deltaRatePercent: number;
}

export interface MonthComparisonItem {
  monthIndex: number;
  monthName: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  totalHours: number;
}

export interface YearComparisonItem {
  year: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  totalHours: number;
}

export interface ComparativeAnalyticsReport {
  dayRankings: DayRankingItem[];
  bestDay: string;
  bottleneckDay: string;
  weekComparisons: WeekComparisonItem[];
  wowGrowthRate: number;
  averageVelocity: number;
  monthComparisons: MonthComparisonItem[];
  peakMonthName: string;
  yearComparisons: YearComparisonItem[];
  comparativeNarrative: string[];
}

export function generateComparativeAnalytics(
  currentWeekTasks: GridTask[],
  allTasks: GridTask[] = [],
  currentWeekNumber: number,
  currentYear: number
): ComparativeAnalyticsReport {
  const taskPool = allTasks.length > 0 ? allTasks : currentWeekTasks;
  const dayKeys: DayType[] = ['urgent', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

  // 1. Day of Week Comparison & Ranking (for Current Week)
  const dayStatsRaw = dayKeys.map(dKey => {
    const dTasks = currentWeekTasks.filter(t => t.dayType === dKey && t.title && t.title.trim().length > 0);
    const completed = dTasks.filter(t => t.isCompleted).length;
    let mins = 0;
    dTasks.forEach(t => {
      const s = parseTimeToMinutes(t.startTime);
      const e = parseTimeToMinutes(t.endTime);
      if (s >= 0 && e > s) mins += e - s;
      else if (s >= 0) mins += 45;
    });
    const rate = dTasks.length > 0 ? Math.round((completed / dTasks.length) * 100) : 0;
    return {
      dayType: dKey,
      dayName: DAY_NAMES[dKey],
      totalTasks: dTasks.length,
      completedTasks: completed,
      completionRate: rate,
      scheduledHours: Math.round((mins / 60) * 10) / 10,
    };
  });

  const sortedByPerf = [...dayStatsRaw].sort((a, b) => {
    if (b.completionRate !== a.completionRate) return b.completionRate - a.completionRate;
    return b.completedTasks - a.completedTasks;
  });

  const bestDayItem = sortedByPerf.find(d => d.totalTasks > 0) || sortedByPerf[0];
  const bottleneckItem = [...sortedByPerf].reverse().find(d => d.totalTasks > 0 && d.totalTasks > d.completedTasks) || sortedByPerf[sortedByPerf.length - 1];

  const dayRankings: DayRankingItem[] = dayStatsRaw.map(item => {
    const rank = sortedByPerf.findIndex(s => s.dayType === item.dayType) + 1;
    return {
      ...item,
      rank,
      isBestDay: item.dayType === bestDayItem?.dayType && item.totalTasks > 0,
      isBottleneck: item.dayType === bottleneckItem?.dayType && item.totalTasks > item.completedTasks,
    };
  });

  // 2. Week-over-Week (WoW) Comparison (Window of 6 weeks, crossing ISO year boundary safely)
  const weekComparisons: WeekComparisonItem[] = [];
  const weekSlots: Array<{ weekNumber: number; year: number }> = [];
  {
    let wCursor = currentWeekNumber;
    let yCursor = currentYear;
    for (let i = 0; i < 6; i++) {
      weekSlots.unshift({ weekNumber: wCursor, year: yCursor });
      if (wCursor > 1) {
        wCursor -= 1;
      } else {
        yCursor -= 1;
        wCursor = getISOWeeksInYear(yCursor);
      }
    }
  }
  let prevRate = 0;

  for (const slot of weekSlots) {
    const w = slot.weekNumber;
    const y = slot.year;
    const wTasks = taskPool.filter(t => Number(t.weekNumber) === w && Number(t.year) === y && t.title && t.title.trim().length > 0);
    const completed = wTasks.filter(t => t.isCompleted).length;
    let mins = 0;
    wTasks.forEach(t => {
      const s = parseTimeToMinutes(t.startTime);
      const e = parseTimeToMinutes(t.endTime);
      if (s >= 0 && e > s) mins += e - s;
      else if (s >= 0) mins += 45;
    });
    const rate = wTasks.length > 0 ? Math.round((completed / wTasks.length) * 100) : 0;
    const delta = weekComparisons.length > 0 ? rate - prevRate : 0;
    prevRate = rate;

    const isCurrent = w === currentWeekNumber && y === currentYear;
    weekComparisons.push({
      weekNumber: w,
      year: y,
      label: `Tuần ${w}${y !== currentYear ? `/${y}` : ''}${isCurrent ? ' (Hiện tại)' : ''}`,
      totalTasks: wTasks.length,
      completedTasks: completed,
      completionRate: rate,
      totalHours: Math.round((mins / 60) * 10) / 10,
      deltaRatePercent: delta,
    });
  }

  const currWeekStat = weekComparisons[weekComparisons.length - 1];
  const prevWeekStat = weekComparisons.length >= 2 ? weekComparisons[weekComparisons.length - 2] : null;
  const wowGrowthRate = prevWeekStat ? currWeekStat.completionRate - prevWeekStat.completionRate : 0;
  const totalCompletedInWeeks = weekComparisons.reduce((acc, curr) => acc + curr.completedTasks, 0);
  const averageVelocity = weekComparisons.length > 0 ? Math.round(totalCompletedInWeeks / weekComparisons.length) : 0;

  // 3. Month-over-Month (MoM) Comparison (12 Months)
  const MONTH_LABELS = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  const monthComparisons: MonthComparisonItem[] = MONTH_LABELS.map((mName, mIdx) => {
    const mTasks = taskPool.filter(t => {
      if (Number(t.year) !== currentYear || !t.title || !t.title.trim()) return false;
      if (t.dateStr) {
        const parts = t.dateStr.split('-');
        if (parts.length >= 2) {
          return parseInt(parts[1], 10) - 1 === mIdx;
        }
      }
      const approxMonth = Math.min(11, Math.floor((Number(t.weekNumber) - 1) / 4.33));
      return approxMonth === mIdx;
    });

    const completed = mTasks.filter(t => t.isCompleted).length;
    let mins = 0;
    mTasks.forEach(t => {
      const s = parseTimeToMinutes(t.startTime);
      const e = parseTimeToMinutes(t.endTime);
      if (s >= 0 && e > s) mins += e - s;
      else if (s >= 0) mins += 45;
    });
    const rate = mTasks.length > 0 ? Math.round((completed / mTasks.length) * 100) : 0;

    return {
      monthIndex: mIdx,
      monthName: mName,
      totalTasks: mTasks.length,
      completedTasks: completed,
      completionRate: rate,
      totalHours: Math.round((mins / 60) * 10) / 10,
    };
  });

  let peakMonth = monthComparisons[0];
  monthComparisons.forEach(m => {
    if (m.totalHours > (peakMonth?.totalHours || 0) || (m.completedTasks > (peakMonth?.completedTasks || 0) && m.totalHours === peakMonth?.totalHours)) {
      peakMonth = m;
    }
  });
  const peakMonthName = peakMonth && peakMonth.totalTasks > 0 ? `${peakMonth.monthName} (${peakMonth.completedTasks} việc xong • ${peakMonth.totalHours}h)` : 'Tháng hiện tại';

  // 4. Year-over-Year (YoY) Comparison
  const yearsSet = new Set<number>([currentYear]);
  taskPool.forEach(t => {
    if (t.year) yearsSet.add(Number(t.year));
  });
  const sortedYears = Array.from(yearsSet).sort((a, b) => a - b);

  const yearComparisons: YearComparisonItem[] = sortedYears.map(yr => {
    const yTasks = taskPool.filter(t => Number(t.year) === yr && t.title && t.title.trim().length > 0);
    const completed = yTasks.filter(t => t.isCompleted).length;
    let mins = 0;
    yTasks.forEach(t => {
      const s = parseTimeToMinutes(t.startTime);
      const e = parseTimeToMinutes(t.endTime);
      if (s >= 0 && e > s) mins += e - s;
      else if (s >= 0) mins += 45;
    });
    const rate = yTasks.length > 0 ? Math.round((completed / yTasks.length) * 100) : 0;
    return {
      year: yr,
      totalTasks: yTasks.length,
      completedTasks: completed,
      completionRate: rate,
      totalHours: Math.round((mins / 60) * 10) / 10,
    };
  });

  // 5. Comparative Narrative Synthesis
  const comparativeNarrative: string[] = [
    `So sánh trong tuần: ${bestDayItem?.dayName || 'Thứ Hai'} dẫn đầu năng suất với tỷ lệ hoàn thành ${bestDayItem?.completionRate || 0}%, trong khi ${bottleneckItem?.dayName || 'Chủ Nhật'} là điểm nghẽn với ${Math.max(0, (bottleneckItem?.totalTasks || 0) - (bottleneckItem?.completedTasks || 0))} việc dở dang.`,
    `So sánh theo tuần (WoW): Vận tốc hoàn thành đạt bình quân ${averageVelocity} việc/tuần; Tuần ${currentWeekNumber} ${wowGrowthRate >= 0 ? `tăng trưởng +${wowGrowthRate}%` : `giảm ${wowGrowthRate}%`} so với tuần trước.`,
    `So sánh theo tháng (MoM): ${peakMonthName} là tháng có khối lượng công việc và mật độ đầu tư thời gian cao nhất trong chu kỳ năm.`,
    `Đánh giá xu hướng: Bạn có năng suất bứt phá cao nhất vào các ngày làm việc chính giữa tuần, hãy duy trì nhịp độ ổn định và tránh dồn việc sang cuối tuần để bảo toàn năng lượng.`,
  ];

  return {
    dayRankings,
    bestDay: bestDayItem?.dayName || 'Chưa xác định',
    bottleneckDay: bottleneckItem?.dayName || 'Chưa xác định',
    weekComparisons,
    wowGrowthRate,
    averageVelocity,
    monthComparisons,
    peakMonthName,
    yearComparisons,
    comparativeNarrative,
  };
}
