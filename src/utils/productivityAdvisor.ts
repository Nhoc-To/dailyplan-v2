/**
 * productivityAdvisor.ts - AI Productivity Assistant & Schedule Intelligence Advisor for DailyPlan V2
 * 
 * Provides deep scheduling analytics, conflict detection, and executive brief:
 * - Productivity & Focus Score (0..100)
 * - Total Scheduled Work Hours & Time-Blocking Ratio
 * - Schedule Conflict & Overlap Detection
 * - Chronotype & Workload Hotspot Analysis
 * - Narrative Executive Summary for Daily Standup / Journaling
 * - Life-Domain Balance Diagnostics
 * - Specific Actionable Advice
 */

import { GridTask, Category, Area, DayType } from '../types/domain';
import { getDateStrForTask } from './dateUtils';
import type { DomainBreakdown, DayWorkload, TimeConflict, ProductivityReport } from './productivityTypes';
export type { DomainBreakdown, DayWorkload, TimeConflict, ProductivityReport } from './productivityTypes';

import { effectiveEndMinutes } from './ganttLayout';
import { DAY_NAMES, parseTimeToMinutes } from './productivityTypes';

function findTimeConflicts(tasks: GridTask[]): TimeConflict[] {
  type Interval = { task: GridTask, start: number, end: number };
  const byDate = new Map<string, Interval[]>();
  const add = (date: string, task: GridTask, start: number, end: number) => {
    if (start >= end) return;
    const entries = byDate.get(date) ?? [];
    entries.push({ task, start, end });
    byDate.set(date, entries);
  };
  for (const t of tasks) {
    const start = parseTimeToMinutes(t.startTime);
    const end = effectiveEndMinutes(start, parseTimeToMinutes(t.endTime));
    if (start < 0 || start >= 1440 || end < 0 || start === end) continue;
    const date = getDateStrForTask(t);
    if (!date) continue;
    if (end <= 1440) add(date, t, start, end);
    else {
      add(date, t, start, 1440);
      const next = new Date(date + 'T00:00:00Z');
      next.setUTCDate(next.getUTCDate() + 1);
      add(next.toISOString().slice(0, 10), t, 0, end - 1440);
    }
  }
  const conflicts: TimeConflict[] = [];
  const seen = new Set<string>();
  const weekdays: DayType[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  for (const dateStr of [...byDate.keys()].sort()) {
    const entries = byDate.get(dateStr)!;
    const dayType = weekdays[new Date(dateStr + 'T00:00:00Z').getUTCDay()];
    entries.sort((a, b) => a.start - b.start || a.task.id.localeCompare(b.task.id));
    for (let i = 0; i < entries.length; i++) {
      const { task: a, end } = entries[i];
      for (let j = i + 1; j < entries.length && entries[j].start < end; j++) {
        const { task: b, start } = entries[j];
        const key = JSON.stringify([a.id, b.id].sort());
        if (a.id === b.id || seen.has(key)) continue;
        seen.add(key);
        conflicts.push({
          dateStr, dayType, dayName: DAY_NAMES[dayType], taskIdA: a.id, taskIdB: b.id,
          overlapStart: start, overlapEnd: Math.min(end, entries[j].end),
          taskTitleA: a.title, taskTitleB: b.title,
          timeRangeA: a.startTime + ' - ' + a.endTime, timeRangeB: b.startTime + ' - ' + b.endTime,
        });
      }
    }
  }
  return conflicts;
}

export function analyzeWeeklyProductivity(
  tasks: GridTask[],
  categories: Category[],
  areas: Area[] = []
): ProductivityReport {
  const validTasks = tasks.filter(t => !t.isSuspendedInstance && t.title?.trim());
  const totalTasks = validTasks.length;
  const completedTasks = validTasks.filter(t => t.isCompleted).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const urgentTasksCount = validTasks.filter(t => t.dayType === 'urgent').length;
  const urgentRatio = totalTasks > 0 ? Math.round((urgentTasksCount / totalTasks) * 100) : 0;

  // 1. Calculate Scheduled Hours, Time Blocking & Deep Work vs Shallow Work
  let totalScheduledMinutes = 0;
  let scheduledCount = 0;
  let lateNightTasksCount = 0;
  let deepWorkMinutes = 0;
  let shallowWorkMinutes = 0;

  // Chronotype 4-session counters
  let morningMins = 0;
  let morningTasks = 0;
  let afternoonMins = 0;
  let afternoonTasks = 0;
  let eveningMins = 0;
  let eveningTasks = 0;
  let nightMins = 0;
  let nightTasks = 0;

  validTasks.forEach(t => {
    const sMin = parseTimeToMinutes(t.startTime);
    const eMin = effectiveEndMinutes(sMin, parseTimeToMinutes(t.endTime));
    if (sMin >= 0 && eMin >= 0 && eMin !== sMin && getDateStrForTask(t)) {
      scheduledCount++;
      const durMins = eMin - sMin;
      totalScheduledMinutes += durMins;

      // Deep Work vs Shallow Work (Cal Newport: block >= 45m continuous focus)
      if (durMins >= 45) {
        deepWorkMinutes += durMins;
      } else {
        shallowWorkMinutes += durMins;
      }

      // Chronotype 4-session analysis
      const hour = Math.floor(sMin / 60);
      if (hour >= 6 && hour < 12) {
        morningMins += durMins;
        morningTasks++;
      } else if (hour >= 12 && hour < 18) {
        afternoonMins += durMins;
        afternoonTasks++;
      } else if (hour >= 18 && hour < 22) {
        eveningMins += durMins;
        eveningTasks++;
      } else {
        nightMins += durMins;
        nightTasks++;
        lateNightTasksCount++;
      }
    } else {
      shallowWorkMinutes += 30; // Unscheduled tasks estimated as shallow work
    }
  });

  const totalCalculatedMins = deepWorkMinutes + shallowWorkMinutes;
  const deepWorkRatio = totalCalculatedMins > 0 ? Math.round((deepWorkMinutes / totalCalculatedMins) * 100) : 0;
  const deepWorkHours = Math.round((deepWorkMinutes / 60) * 10) / 10;
  const shallowWorkHours = Math.round((shallowWorkMinutes / 60) * 10) / 10;

  const totalSessionMins = morningMins + afternoonMins + eveningMins + nightMins;
  const chronotype = {
    morning: {
      count: morningTasks,
      hours: Math.round((morningMins / 60) * 10) / 10,
      percentage: totalSessionMins > 0 ? Math.round((morningMins / totalSessionMins) * 100) : 0,
    },
    afternoon: {
      count: afternoonTasks,
      hours: Math.round((afternoonMins / 60) * 10) / 10,
      percentage: totalSessionMins > 0 ? Math.round((afternoonMins / totalSessionMins) * 100) : 0,
    },
    evening: {
      count: eveningTasks,
      hours: Math.round((eveningMins / 60) * 10) / 10,
      percentage: totalSessionMins > 0 ? Math.round((eveningMins / totalSessionMins) * 100) : 0,
    },
    night: {
      count: nightTasks,
      hours: Math.round((nightMins / 60) * 10) / 10,
      percentage: totalSessionMins > 0 ? Math.round((nightMins / totalSessionMins) * 100) : 0,
    },
    burnoutAlert: (nightTasks >= 2 && totalSessionMins > 0 && Math.round((nightMins / totalSessionMins) * 100) > 10) || nightTasks >= 3,
  };

  const totalHoursScheduled = Math.round((totalScheduledMinutes / 60) * 10) / 10;
  const floatingCount = totalTasks - scheduledCount;
  const timeBlockingRatio = totalTasks > 0 ? Math.round((scheduledCount / totalTasks) * 100) : 0;

  // 2. Day Workloads & Duration per Day
  const byDate = new Map<string, GridTask[]>();
  for (const task of validTasks) {
    const date = getDateStrForTask(task);
    if (!date) continue;
    const rows = byDate.get(date) ?? [];
    rows.push(task);
    byDate.set(date, rows);
  }
  const weekdays: DayType[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const dayWorkloads: DayWorkload[] = [...byDate.keys()].sort().map(date => {
    const dayTasks = byDate.get(date)!;
    const dKey = weekdays[new Date(date + 'T00:00:00Z').getUTCDay()];
    const dayCompleted = dayTasks.filter(t => t.isCompleted).length;
    let dayMins = 0;
    dayTasks.forEach(t => {
      const s = parseTimeToMinutes(t.startTime);
      if (s >= 0) dayMins += effectiveEndMinutes(s, parseTimeToMinutes(t.endTime)) - s;
    });

    const rate = dayTasks.length > 0 ? Math.round((dayCompleted / dayTasks.length) * 100) : 0;
    return {
      dayType: dKey,
      dayName: DAY_NAMES[dKey] + ' ' + date.slice(5).split('-').reverse().join('/'),
      totalTasks: dayTasks.length,
      completedTasks: dayCompleted,
      scheduledHours: Math.round((dayMins / 60) * 10) / 10,
      rate,
      isOverloaded: dayTasks.length >= 6 || dayMins >= 6 * 60,
    };
  });

  // Find Busiest and Lightest regular days (mon..sun)
  const regularDays = dayWorkloads.filter(d => d.dayType !== 'urgent');
  let busiestDay = regularDays[0];
  let lightestDay = regularDays[0];

  regularDays.forEach(d => {
    if (d.totalTasks > (busiestDay?.totalTasks || 0) || (d.scheduledHours > (busiestDay?.scheduledHours || 0) && d.totalTasks === busiestDay?.totalTasks)) {
      busiestDay = d;
    }
    if (d.totalTasks < (lightestDay?.totalTasks ?? 999)) {
      lightestDay = d;
    }
  });

  const busiestDayName = busiestDay ? `${busiestDay.dayName} (${busiestDay.totalTasks} việc • ${busiestDay.scheduledHours}h)` : 'Chưa có';
  const lightestDayName = lightestDay ? `${lightestDay.dayName} (${lightestDay.totalTasks} việc)` : 'Chưa có';

  // 3. Schedule Conflict & Overlap Detection
  const timeConflicts = findTimeConflicts(validTasks);

  // 4. Focus Score Calculation
  let score = 0;
  if (totalTasks > 0) {
    score = Math.round(
      completionRate * 0.6 +
      (100 - Math.min(100, urgentRatio * 1.5)) * 0.2 +
      (timeConflicts.length === 0 ? 20 : Math.max(0, 20 - timeConflicts.length * 7))
    );
  }
  score = Math.max(10, Math.min(100, score));

  let scoreLabel = 'Cần nỗ lực hơn';
  let scoreColor = '#f59e0b';
  if (score >= 85) {
    scoreLabel = 'Năng suất Xuất Sắc';
    scoreColor = '#10b981';
  } else if (score >= 70) {
    scoreLabel = 'Hiệu suất Tốt';
    scoreColor = '#0284c7';
  } else if (score >= 50) {
    scoreLabel = 'Tiến độ Ổn định';
    scoreColor = '#c084fc';
  } else {
    scoreLabel = 'Cần Tái Cấu Trúc Lịch';
    scoreColor = '#ef4444';
  }

  // 5. Domain / Area Breakdown
  const domainBreakdowns: DomainBreakdown[] = areas.map(area => {
    const areaCats = categories.filter(c => c.areaId === area.id).map(c => c.id);
    const areaTasks = validTasks.filter(t => areaCats.includes(t.categoryId) || t.areaId === area.id);
    const areaCompleted = areaTasks.filter(t => t.isCompleted).length;
    const percentage = totalTasks > 0 ? Math.round((areaTasks.length / totalTasks) * 100) : 0;
    return {
      id: area.id,
      name: area.name,
      color: area.color,
      count: areaTasks.length,
      completed: areaCompleted,
      percentage,
    };
  }).filter(d => d.count > 0);

  // 6. Peak Time Slot Analysis
  let morningCount = 0;
  let afternoonCount = 0;
  let eveningCount = 0;

  validTasks.forEach(t => {
    if (!t.startTime) return;
    const hour = parseInt(t.startTime.split(':')[0], 10);
    if (isNaN(hour)) return;
    if (hour >= 6 && hour < 12) morningCount++;
    else if (hour >= 12 && hour < 18) afternoonCount++;
    else if (hour >= 18 && hour <= 23) eveningCount++;
  });

  let peakTimeSlot: 'morning' | 'afternoon' | 'evening' | 'balanced' = 'morning';
  let peakTimeSlotLabel = 'Ca Sáng (06:00 - 12:00)';
  if (afternoonCount > morningCount && afternoonCount > eveningCount) {
    peakTimeSlot = 'afternoon';
    peakTimeSlotLabel = 'Ca Chiều (12:00 - 18:00)';
  } else if (eveningCount > morningCount && eveningCount > afternoonCount) {
    peakTimeSlot = 'evening';
    peakTimeSlotLabel = 'Ca Tối (18:00 - 23:00)';
  } else if (totalTasks === 0 || (morningCount === 0 && afternoonCount === 0 && eveningCount === 0)) {
    peakTimeSlot = 'balanced';
    peakTimeSlotLabel = 'Chưa đặt giờ cụ thể';
  }

  // 7. Executive Narrative Summary (Spoken Assistant Voice)
  let executiveSummary = '';
  if (totalTasks === 0) {
    executiveSummary = 'Tuần này chưa có công việc nào được lên kế hoạch. Hãy bắt đầu bằng cách thêm các mục tiêu trọng tâm vào ma trận để theo dõi hiệu suất.';
  } else {
    executiveSummary = `Trong kỳ này bạn đã lên kế hoạch cho tổng cộng ${totalTasks} nhiệm vụ với ước tính ~${totalHoursScheduled} giờ làm việc và học tập. Hiện tại bạn đã hoàn thành ${completedTasks} việc (${completionRate}%). Khung giờ tập trung cao nhất rơi vào ${peakTimeSlotLabel}. Ngày bận rộn nhất là ${busiestDayName}. ${
      timeConflicts.length > 0
        ? `Lưu ý: Phát hiện ${timeConflicts.length} điểm xung đột khung giờ cần điều chỉnh lại.`
        : 'Lịch trình không có xung đột giờ, phân bổ thời gian tương đối mượt mà.'
    }`;
  }

  // 8. Intelligent Diagnostic Cards
  const insights: ProductivityReport['insights'] = [];

  // Card 1: Completion Milestone
  if (completionRate >= 75) {
    insights.push({
      type: 'achievement',
      title: 'Tốc độ hoàn thành vượt trội',
      description: `Bạn đã xử lý xong ${completedTasks}/${totalTasks} nhiệm vụ (${completionRate}%). Tiến độ kỳ này đang đi trước mục tiêu!`,
      metric: `${completionRate}%`,
    });
  } else if (completionRate >= 40) {
    insights.push({
      type: 'achievement',
      title: 'Tiến độ tuần đang trên đà tốt',
      description: `Đã hoàn thành ${completedTasks} công việc. Còn ${pendingTasks} việc cần giải quyết trong các ngày tới.`,
      metric: `${completionRate}%`,
    });
  } else if (totalTasks > 0) {
    insights.push({
      type: 'warning',
      title: 'Nhiều nhiệm vụ đang tồn đọng',
      description: `Tỷ lệ hoàn thành hiện đạt ${completionRate}%. Hãy ưu tiên các đầu việc ngắn hạn để kích hoạt đà hưng phấn.`,
      metric: `${pendingTasks} việc chưa xong`,
    });
  }

  // Card 2: Time Conflict Warning
  if (timeConflicts.length > 0) {
    const first = timeConflicts[0];
    insights.push({
      type: 'warning',
      title: `Phát hiện ${timeConflicts.length} xung đột giờ`,
      description: `Tại ${first.dayName}: "${first.taskTitleA}" (${first.timeRangeA}) đè chéo giờ với "${first.taskTitleB}" (${first.timeRangeB}).`,
      metric: `${timeConflicts.length} xung đột`,
    });
  }

  // Card 3: Bottlenecks & Overload
  const overloadedDays = dayWorkloads.filter(d => d.dayType !== 'urgent' && d.isOverloaded);
  if (overloadedDays.length > 0) {
    const dayNamesStr = overloadedDays.map(d => d.dayName).join(', ');
    insights.push({
      type: 'warning',
      title: 'Điểm nóng quá tải lịch trình',
      description: `${dayNamesStr} đang có từ ${overloadedDays[0].totalTasks}+ công việc (~${overloadedDays[0].scheduledHours}h). Nguy cơ mệt mỏi vào cuối ngày.`,
      metric: `Quá tải tại ${dayNamesStr}`,
    });
  } else {
    insights.push({
      type: 'advice',
      title: 'Phân bổ lịch trình cân đối',
      description: 'Số lượng nhiệm vụ giữa các ngày trong tuần được dàn đều hợp lý, không có ngày nào vượt quá ngưỡng quá tải.',
      metric: 'Lịch trình cân đối',
    });
  }

  // Card 4: Life Balance Diagnostic
  if (domainBreakdowns.length > 0) {
    const topDomain = [...domainBreakdowns].sort((a, b) => b.count - a.count)[0];
    if (topDomain && topDomain.percentage >= 60) {
      insights.push({
        type: 'balance',
        title: `Tập trung chuyên biệt vào ${topDomain.name}`,
        description: `${topDomain.name} chiếm tới ${topDomain.percentage}% tổng khối lượng tuần. Hãy dành thêm thời gian cho sức khỏe và phục hồi.`,
        metric: `${topDomain.percentage}% ${topDomain.name}`,
      });
    } else {
      insights.push({
        type: 'balance',
        title: 'Cân bằng đa lĩnh vực hài hòa',
        description: `Thời gian của bạn được chia sẻ đều cho ${domainBreakdowns.length} lĩnh vực cuộc sống khác nhau.`,
        metric: `${domainBreakdowns.length} lĩnh vực`,
      });
    }
  }

  // Card 5: Urgent Task Ratio
  if (urgentRatio >= 25) {
    insights.push({
      type: 'warning',
      title: 'Tỷ lệ việc phát sinh gấp cao',
      description: `Ô Việc Gấp chiếm ${urgentRatio}% toàn bộ kỳ. Bạn đang ở thế bị động ứng phó thay vì chủ động kiểm soát lịch trình.`,
      metric: `${urgentRatio}% việc gấp`,
    });
  }

  // 9. Actionable Schedule Recommendations
  const recommendations: string[] = [];

  if (chronotype.burnoutAlert) {
    recommendations.push('Cắt giảm khối lượng ca đêm (22:00 - 05:00): Chuyển bớt việc ca đêm về ca sáng hoặc ca chiều để phục hồi nhịp sinh học và phòng tránh kiệt sức (Burnout Alert).');
  }

  if (timeConflicts.length > 0) {
    recommendations.push(`Khắc phục ngay điểm xung đột giờ tại ${timeConflicts[0].dayName} giữa "${timeConflicts[0].taskTitleA}" và "${timeConflicts[0].taskTitleB}" bằng cách dời 1 việc sang khung giờ khác.`);
  }

  if (urgentTasksCount > 0) {
    recommendations.push(`Giải quyết dứt điểm ${urgentTasksCount} công việc trong ô Việc Gấp khi lập kế hoạch ngày để giải tỏa áp lực tâm lý.`);
  }

  if (overloadedDays.length > 0) {
    const slackDays = dayWorkloads.filter(d => d.dayType !== 'urgent' && d.totalTasks <= 2);
    if (slackDays.length > 0) {
      recommendations.push(`San sẻ 1-2 công việc từ ${overloadedDays[0].dayName} (${overloadedDays[0].scheduledHours}h) sang ${slackDays[0].dayName} để duy trì nhịp năng lượng bền bỉ.`);
    }
  }

  if (timeBlockingRatio < 40 && totalTasks >= 5) {
    recommendations.push(`Hiện có ${floatingCount} công việc chưa được gắn giờ cụ thể. Hãy áp dụng Time-blocking (ấn định giờ bắt đầu & kết thúc) để tăng 35% khả năng hoàn thành.`);
  }

  if (lateNightTasksCount >= 3) {
    recommendations.push(`Có ${lateNightTasksCount} công việc được xếp sau 21:00 đêm. Cân nhắc chuyển các công việc cần tư duy nặng lên ca sáng/chiều để đảm bảo chất lượng giấc ngủ.`);
  }

  if (peakTimeSlot === 'morning') {
    recommendations.push('Bạn đạt độ tập trung cao nhất vào buổi sáng. Hãy đặt những công việc đòi hỏi tập trung sâu vào khung 08:00 - 11:00.');
  } else if (peakTimeSlot === 'evening') {
    recommendations.push('Nhiều công việc được xếp vào buổi tối. Đảm bảo kết thúc trước 22:30 để không ảnh hưởng đến phục hồi sinh học.');
  }

  if (completionRate < 60 && pendingTasks > 5) {
    recommendations.push('Áp dụng nguyên tắc "Ăn con ếch" (Eat That Frog): Chọn đúng 1 nhiệm vụ quan trọng nhất mỗi ngày và hoàn thành trước khi mở các việc khác.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Lịch trình tuần đang rất tối ưu! Hãy duy trì nhịp điệu sinh hoạt và nghỉ ngơi hợp lý để tiếp tục bứt phá.');
  }

  return {
    focusScore: totalTasks ? score : null,
    scoreLabel: totalTasks ? scoreLabel : 'Chưa có dữ liệu',
    scoreColor,
    totalTasks,
    completedTasks,
    pendingTasks,
    completionRate,
    urgentRatio,
    totalHoursScheduled,
    scheduledCount,
    floatingCount,
    timeBlockingRatio,
    deepWorkHours,
    shallowWorkHours,
    deepWorkRatio,
    busiestDayName,
    lightestDayName,
    timeConflicts,
    lateNightTasksCount,
    executiveSummary,
    domainBreakdowns,
    dayWorkloads,
    overloadedDays,
    chronotype,
    peakTimeSlot,
    peakTimeSlotLabel,
    insights: totalTasks ? insights : [],
    recommendations: totalTasks ? recommendations : [],
  };
}

// -------------------------------------------------------------
// Comparative Analytics System (Multi-period: Day, Week, Month, Year)
// -------------------------------------------------------------

export { generateComparativeAnalytics } from './productivityComparative';
export type { DayRankingItem, WeekComparisonItem, MonthComparisonItem, YearComparisonItem, ComparativeAnalyticsReport } from './productivityComparative';
