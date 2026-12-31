import { DayType } from '../types/domain';

export interface DomainBreakdown {
  id: string;
  name: string;
  color: string;
  count: number;
  completed: number;
  percentage: number;
}

export interface DayWorkload {
  dayType: DayType;
  dayName: string;
  totalTasks: number;
  completedTasks: number;
  scheduledHours: number;
  rate: number;
  isOverloaded: boolean;
}

export interface TimeConflict {
  dateStr: string;
  dayType: DayType;
  taskIdA: string;
  taskIdB: string;
  overlapStart: number;
  overlapEnd: number;
  dayName: string;
  taskTitleA: string;
  taskTitleB: string;
  timeRangeA: string;
  timeRangeB: string;
}

export interface ProductivityReport {
  focusScore: number | null;
  scoreLabel: string;
  scoreColor: string;

  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
  urgentRatio: number;

  totalHoursScheduled: number;
  scheduledCount: number;
  floatingCount: number;
  timeBlockingRatio: number;
  busiestDayName: string;
  lightestDayName: string;
  timeConflicts: TimeConflict[];
  lateNightTasksCount: number;

  executiveSummary: string;

  deepWorkHours: number;
  shallowWorkHours: number;
  deepWorkRatio: number;

  chronotype: {
    morning: { count: number; hours: number; percentage: number };
    afternoon: { count: number; hours: number; percentage: number };
    evening: { count: number; hours: number; percentage: number };
    night: { count: number; hours: number; percentage: number };
    burnoutAlert: boolean;
  };
  overloadedDays: DayWorkload[];

  domainBreakdowns: DomainBreakdown[];
  dayWorkloads: DayWorkload[];
  peakTimeSlot: 'morning' | 'afternoon' | 'evening' | 'balanced';
  peakTimeSlotLabel: string;

  insights: {
    type: 'achievement' | 'warning' | 'advice' | 'balance';
    title: string;
    description: string;
    metric?: string;
  }[];

  recommendations: string[];
}

export const DAY_NAMES: Record<DayType, string> = {
  urgent: 'Việc Gấp',
  mon: 'Thứ Hai',
  tue: 'Thứ Ba',
  wed: 'Thứ Tư',
  thu: 'Thứ Năm',
  fri: 'Thứ Sáu',
  sat: 'Thứ Bảy',
  sun: 'Chủ Nhật',
};

export function parseTimeToMinutes(timeStr?: string): number {
  if (timeStr === '24:00') return 1440;
  if (!timeStr || !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(timeStr)) return -1;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}
