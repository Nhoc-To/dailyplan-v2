import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { GridTask, Schedule, Category } from '../../types/domain.js';
import { analyzeWeeklyProductivity, generateComparativeAnalytics } from '../../utils/productivityAdvisor.js';
import { resolvePeriodRange, collectTasksForPeriod, buildPeriodAnalyticsReport } from '../../utils/periodAnalytics.js';
import { test, readDirSources, readCssBundle } from '../testHarness.js';

export async function runAnalyticsAndAdvisorSuite(): Promise<void> {
  console.log('\n🧠 8. Testing AI Productivity Assistant & Schedule Diagnostics:');
  await test('analyzeWeeklyProductivity generates focus score, diagnostic cards, and recommendations', () => {
    const mockTasks: GridTask[] = [
      { id: 't1', dayType: 'urgent', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Urgent Fix', categoryId: 'cat-dev', startTime: '08:00', endTime: '09:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 't2', dayType: 'mon', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Deep Work A', categoryId: 'cat-study', startTime: '09:00', endTime: '11:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 't3', dayType: 'mon', weekNumber: 45, year: 2026, rowIndex: 1, title: 'Deep Work B', categoryId: 'cat-study', startTime: '10:00', endTime: '12:00', isCompleted: false, orderIndex: 1, createdAt: '' },
      { id: 't4', dayType: 'tue', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Workout', categoryId: 'cat-run', startTime: '17:00', endTime: '18:00', isCompleted: false, orderIndex: 0, createdAt: '' },
    ];

    const mockCats = [
      { id: 'cat-study', areaId: 'area-study', name: 'Học tập', color: '#38bdf8', icon: '', selfAssessment: '', isChecked: true },
      { id: 'cat-dev', areaId: 'area-career', name: 'Công việc', color: '#c084fc', icon: '', selfAssessment: '', isChecked: true },
      { id: 'cat-run', areaId: 'area-health', name: 'Thể thao', color: '#4ade80', icon: '', selfAssessment: '', isChecked: true },
    ];

    const mockAreas = [
      { id: 'area-study', name: 'Học tập', color: '#38bdf8', icon: '', orderIndex: 0 },
      { id: 'area-career', name: 'Công việc', color: '#c084fc', icon: '', orderIndex: 1 },
      { id: 'area-health', name: 'Sức khỏe', color: '#4ade80', icon: '', orderIndex: 2 },
    ];

    const report = analyzeWeeklyProductivity(mockTasks, mockCats, mockAreas);
    assert.strictEqual(report.totalTasks, 4);
    assert.strictEqual(report.completedTasks, 2);
    assert.strictEqual(report.completionRate, 50);
    assert.ok(report.focusScore !== null && report.focusScore >= 40 && report.focusScore <= 70);
    assert.strictEqual(report.peakTimeSlot, 'morning');
    assert.ok(report.insights.length >= 2);
    assert.ok(report.recommendations.length >= 1);
    assert.ok(report.deepWorkHours > 0);
    assert.ok(report.deepWorkRatio >= 50);
    assert.ok(report.chronotype.morning.count >= 2);
    assert.strictEqual(report.chronotype.burnoutAlert, false);
  });
  await test('analyzeWeeklyProductivity detects Chronotype night workload and triggers burnoutAlert', () => {
    const nightTasks: GridTask[] = [
      { id: 'n1', dayType: 'mon', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Late Coding 1', categoryId: 'cat-dev', startTime: '22:30', endTime: '23:45', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'n2', dayType: 'tue', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Late Coding 2', categoryId: 'cat-dev', startTime: '23:00', endTime: '01:00', isCompleted: false, orderIndex: 1, createdAt: '' },
      { id: 'n3', dayType: 'wed', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Late Coding 3', categoryId: 'cat-dev', startTime: '02:00', endTime: '03:30', isCompleted: false, orderIndex: 2, createdAt: '' },
    ];
    const report = analyzeWeeklyProductivity(nightTasks, [], []);
    assert.strictEqual(report.chronotype.night.count, 3);
    assert.strictEqual(report.chronotype.burnoutAlert, true);
    assert.ok(report.recommendations.some(r => r.includes('ca đêm') || r.includes('22:00')));
  });
  await test('analyzeWeeklyProductivity handles zero tasks gracefully with no score and default narrative', () => {
    const report = analyzeWeeklyProductivity([], [], []);
    assert.strictEqual(report.totalTasks, 0);
    assert.strictEqual(report.completedTasks, 0);
    assert.strictEqual(report.completionRate, 0);
    assert.strictEqual(report.focusScore, null);
    assert.strictEqual(report.deepWorkHours, 0);
    assert.strictEqual(report.chronotype.burnoutAlert, false);
    assert.ok(report.executiveSummary.length > 0);
  });
  await test('analyzeWeeklyProductivity achieves high score (90+) when all tasks are scheduled and completed', () => {
    const perfectTasks: GridTask[] = [
      { id: 'p1', dayType: 'mon', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Deep Work 1', categoryId: 'cat-1', startTime: '08:00', endTime: '10:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 'p2', dayType: 'tue', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Deep Work 2', categoryId: 'cat-1', startTime: '09:00', endTime: '11:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 'p3', dayType: 'wed', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Deep Work 3', categoryId: 'cat-1', startTime: '13:00', endTime: '15:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 'p4', dayType: 'thu', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Deep Work 4', categoryId: 'cat-1', startTime: '14:00', endTime: '16:00', isCompleted: true, orderIndex: 0, createdAt: '' },
    ];
    const report = analyzeWeeklyProductivity(perfectTasks, [], []);
    assert.strictEqual(report.completionRate, 100);
    assert.strictEqual(report.timeBlockingRatio, 100);
    assert.ok(report.focusScore !== null && report.focusScore >= 90);
  });
  await test('generateComparativeAnalytics accurately ranks days and identifies best day and bottleneck', () => {
    const tasks: GridTask[] = [
      { id: '1', dayType: 'mon', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Task Mon 1', categoryId: '', isCompleted: true, orderIndex: 0, createdAt: '', startTime: '', endTime: '' },
      { id: '2', dayType: 'mon', weekNumber: 45, year: 2026, rowIndex: 1, title: 'Task Mon 2', categoryId: '', isCompleted: true, orderIndex: 1, createdAt: '', startTime: '', endTime: '' },
      { id: '3', dayType: 'tue', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Task Tue 1', categoryId: '', isCompleted: false, orderIndex: 0, createdAt: '', startTime: '', endTime: '' },
      { id: '4', dayType: 'wed', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Task Wed 1', categoryId: '', isCompleted: true, orderIndex: 0, createdAt: '', startTime: '', endTime: '' },
    ];
    const comp = generateComparativeAnalytics(tasks, tasks, 45, 2026);
    assert.strictEqual(comp.bestDay, 'Thứ Hai');
    assert.strictEqual(comp.bottleneckDay, 'Thứ Ba');
    assert.strictEqual(comp.dayRankings.find(d => d.dayType === 'mon')?.completionRate, 100);
    assert.strictEqual(comp.dayRankings.find(d => d.dayType === 'tue')?.completionRate, 0);
  });
  await test('generateComparativeAnalytics computes WoW trends, monthly distribution and YoY comparisons', () => {
    const allMock: GridTask[] = [
      { id: 'w44-1', dayType: 'mon', weekNumber: 44, year: 2026, rowIndex: 0, title: 'Task 44', categoryId: '', isCompleted: true, orderIndex: 0, createdAt: '', dateStr: '2026-10-26', startTime: '', endTime: '' },
      { id: 'w45-1', dayType: 'mon', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Task 45A', categoryId: '', isCompleted: true, orderIndex: 0, createdAt: '', dateStr: '2026-11-02', startTime: '', endTime: '' },
      { id: 'w45-2', dayType: 'tue', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Task 45B', categoryId: '', isCompleted: true, orderIndex: 1, createdAt: '', dateStr: '2026-11-03', startTime: '', endTime: '' },
      { id: 'w45-3', dayType: 'wed', weekNumber: 45, year: 2026, rowIndex: 0, title: 'Task 45C', categoryId: '', isCompleted: false, orderIndex: 2, createdAt: '', dateStr: '2026-11-04', startTime: '', endTime: '' },
    ];
    const comp = generateComparativeAnalytics(allMock.filter(t => t.weekNumber === 45), allMock, 45, 2026);
    assert.ok(comp.weekComparisons.length >= 2);
    assert.strictEqual(comp.averageVelocity >= 1, true);
    assert.strictEqual(comp.monthComparisons.length, 12);
    assert.ok(comp.comparativeNarrative.length >= 3);
  });


  console.log('\n[27] Stage 8 Tests (5-Period Bento BI Analytics & Yearly Scroll Fix):');
  await test('resolvePeriodRange handles week (53-week boundary), month, quarter, and year accurately', () => {
    const w1_2027 = resolvePeriodRange({ periodType: 'week', weekNumber: 1, year: 2027 });
    assert.strictEqual(w1_2027.prevSelection?.weekNumber, 53);
    assert.strictEqual(w1_2027.prevSelection?.year, 2026);
    assert.strictEqual(w1_2027.daysCount, 7);

    const feb2024 = resolvePeriodRange({ periodType: 'month', month: 2, year: 2024 });
    assert.strictEqual(feb2024.startISO, '2024-02-01');
    assert.strictEqual(feb2024.endISO, '2024-02-29');
    assert.strictEqual(feb2024.daysCount, 29);

    const q2 = resolvePeriodRange({ periodType: 'quarter', quarter: 2, year: 2026 });
    assert.strictEqual(q2.startISO, '2026-04-01');
    assert.strictEqual(q2.endISO, '2026-06-30');
    assert.strictEqual(q2.prevSelection?.quarter, 1);

    const yr = resolvePeriodRange({ periodType: 'year', year: 2026 });
    assert.strictEqual(yr.startISO, '2026-01-01');
    assert.strictEqual(yr.endISO, '2026-12-31');
    assert.strictEqual(yr.daysCount, 365);
  });
  await test('resolvePeriodRange resolves semester from Schedule in both date and week modes', () => {
    const dateSch: Schedule = {
      id: 'sem-date',
      name: 'HK1 2026',
      semester: 'Học kỳ 1',
      academicYear: '2026-2027',
      applyMode: 'date',
      startWeek: 1,
      endWeek: 15,
      startDate: '2026-09-07',
      endDate: '2026-12-20',
      isActive: false,
      createdAt: '',
      subjects: [],
    };
    const rDate = resolvePeriodRange({ periodType: 'semester', year: 2026, semesterScheduleId: 'sem-date' }, [dateSch]);
    assert.strictEqual(rDate.startISO, '2026-09-07');
    assert.strictEqual(rDate.endISO, '2026-12-20');
    assert.strictEqual(rDate.selectedSchedule?.id, 'sem-date');

    const weekSch: Schedule = {
      id: 'sem-week',
      name: 'HK2',
      applyMode: 'week',
      startWeek: 1,
      endWeek: 4,
      isActive: true,
      createdAt: '',
      subjects: [],
    };
    const rWeek = resolvePeriodRange(
      { periodType: 'semester', year: 2026, semesterScheduleId: 'sem-week' },
      [weekSch],
      '2026-02-02'
    );
    assert.strictEqual(rWeek.startISO, '2026-02-02');
    assert.strictEqual(rWeek.endISO, '2026-03-01');
    assert.strictEqual(rWeek.daysCount, 28);
  });
  await test('collectTasksForPeriod in semester mode merges multi-week TKB sessions (keeping completion) and regular tasks', () => {
    const sch: Schedule = {
      id: 'sem-merge',
      name: 'HK Test',
      semester: 'HK Test',
      applyMode: 'date',
      startWeek: 1,
      endWeek: 3,
      startDate: '2026-09-07',
      endDate: '2026-09-27', // 3 weeks: W37, W38, W39
      isActive: false,
      createdAt: '',
      subjects: [
        {
          id: 'sub-merge',
          scheduleId: 'sem-merge',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Cấu trúc dữ liệu',
          code: 'CS201',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:15',
          room: 'A101',
          teacher: 'GV X',
          classType: 'theory',
          absentCount: 3,
          totalSessions: 10,
        },
      ],
    };
    const savedTkbCompleted: GridTask = {
      id: 'task-sch-sem-merge-sub-merge-37-2026',
      dayType: 'mon',
      dateStr: '2026-09-07',
      weekNumber: 37,
      year: 2026,
      rowIndex: 0,
      title: 'Cấu trúc dữ liệu - A101 (CS201)',
      categoryId: 'cat-schedule',
      startTime: '07:00',
      endTime: '09:15',
      isCompleted: true,
      orderIndex: 0,
      createdAt: '',
      isFromSchedule: true,
      scheduleSubjectId: 'sub-merge',
    };
    const regInPeriod: GridTask = {
      id: 'reg-in',
      dayType: 'wed',
      dateStr: '2026-09-16',
      weekNumber: 38,
      year: 2026,
      rowIndex: 0,
      title: 'Làm bài tập lớn',
      categoryId: 'cat-1',
      startTime: '14:00',
      endTime: '16:00',
      isCompleted: true,
      orderIndex: 0,
      createdAt: '',
    };
    const regOutPeriod: GridTask = {
      id: 'reg-out',
      dayType: 'wed',
      dateStr: '2026-10-14',
      weekNumber: 42,
      year: 2026,
      rowIndex: 0,
      title: 'Ngoài kỳ',
      categoryId: 'cat-1',
      startTime: '14:00',
      endTime: '15:00',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };

    const collected = collectTasksForPeriod(
      { periodType: 'semester', year: 2026, semesterScheduleId: 'sem-merge' },
      [savedTkbCompleted, regInPeriod, regOutPeriod],
      [sch]
    );
    const tkbSessions = collected.filter(t => t.isFromSchedule);
    assert.strictEqual(tkbSessions.length, 3, 'Should synthesize all 3 Monday sessions across semester');
    assert.strictEqual(tkbSessions.filter(t => t.isCompleted).length, 1, 'Should preserve saved completion state');
    assert.ok(collected.some(t => t.id === 'reg-in'));
    assert.ok(!collected.some(t => t.id === 'reg-out'));
  });
  await test('buildPeriodAnalyticsReport computes adaptive velocity buckets and source breakdown for all 5 periods', () => {
    const sampleTasks: GridTask[] = [
      { id: 'p-1', dayType: 'mon', dateStr: '2026-08-17', weekNumber: 34, year: 2026, rowIndex: 0, title: 'Task Mon', categoryId: 'c1', startTime: '08:00', endTime: '10:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 'p-2', dayType: 'tue', dateStr: '2026-08-18', weekNumber: 34, year: 2026, rowIndex: 0, title: 'Task Tue', categoryId: 'c1', startTime: '09:00', endTime: '10:00', isCompleted: false, orderIndex: 0, createdAt: '' },
    ];
    const cats: Category[] = [
      { id: 'c1', areaId: 'a1', name: 'Mục tiêu Q3', color: '#38bdf8', icon: '', selfAssessment: '', isChecked: true, quarter: 'Q3' },
    ];
    const areas = [{ id: 'a1', name: 'Học tập', color: '#38bdf8', icon: '', orderIndex: 0 }];

    const wRep = buildPeriodAnalyticsReport({ periodType: 'week', weekNumber: 34, year: 2026 }, sampleTasks, cats, areas, []);
    assert.strictEqual(wRep.velocityBuckets.length, 7);
    assert.strictEqual(wRep.sourceBreakdown.regularTotal, 2);

    const mRep = buildPeriodAnalyticsReport({ periodType: 'month', month: 8, year: 2026 }, sampleTasks, cats, areas, []);
    assert.ok(mRep.velocityBuckets.length >= 5);

    const qRep = buildPeriodAnalyticsReport({ periodType: 'quarter', quarter: 3, year: 2026 }, sampleTasks, cats, areas, []);
    assert.strictEqual(qRep.velocityBuckets.length, 3);
    assert.strictEqual(qRep.quarterGoalsSummary?.quarter, 'Q3');
    assert.strictEqual(qRep.quarterGoalsSummary?.completedGoals, 1);

    const yRep = buildPeriodAnalyticsReport({ periodType: 'year', year: 2026 }, sampleTasks, cats, areas, []);
    assert.strictEqual(yRep.velocityBuckets.length, 12);
    assert.strictEqual(yRep.yearlySummary?.areaCount, 1);
    assert.strictEqual(yRep.yearlySummary?.categoryCount, 1);
  });
  await test('buildPeriodAnalyticsReport flags subject absence >= 20% warning in semester summary', () => {
    const sch: Schedule = {
      id: 'sem-warn',
      name: 'HK Warning',
      applyMode: 'date',
      startWeek: 1,
      endWeek: 2,
      startDate: '2026-09-07',
      endDate: '2026-09-20',
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'sub-warn',
          scheduleId: 'sem-warn',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Toán rời rạc',
          code: 'MTH102',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:15',
          room: 'B202',
          teacher: '',
          classType: 'theory',
          absentCount: 3,
          totalSessions: 10,
        },
      ],
    };
    const rep = buildPeriodAnalyticsReport(
      { periodType: 'semester', year: 2026, semesterScheduleId: 'sem-warn' },
      [],
      [],
      [],
      [sch]
    );
    assert.ok(rep.semesterSummary);
    assert.strictEqual(rep.semesterSummary.subjectStats[0].absenceRate, 30);
    assert.strictEqual(rep.semesterSummary.subjectStats[0].isWarning, true);
  });
  await test('yearly.css fixes flex scroll clipping and WorkloadProgressPanel omits moved summary cards', () => {
    const yearlyCss = readCssBundle('src/styles/yearly.css');
    assert.ok(yearlyCss.includes('display: flex;\r\n  flex-direction: column;') || yearlyCss.includes('display: flex;\n  flex-direction: column;'));
    assert.ok(yearlyCss.includes('min-height: 0;'));
    assert.ok(yearlyCss.includes('min-width: 0;'));

    const panelSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/yearly/WorkloadProgressPanel.tsx'), 'utf8');
    assert.ok(!panelSrc.includes('Tổng Kết Mục Tiêu Năm'), 'Year summary banner must be moved to Reports tab');
    assert.ok(!panelSrc.includes('TẢI HỌC TẬP HỌC KỲ'), 'Semester workload card must be moved to Reports tab');
  });
  await test('BentoAnalyticsDashboard wires 5 period tabs and PrintDocumentView syncs reportSelection', () => {
    const biSrc = readDirSources('src/components/analytics');
    for (const label of ["'Tuần'", "'Tháng'", "'Quý'", "'Học kỳ'", "'Năm'"]) {
      assert.ok(biSrc.includes(label), `Missing period tab ${label}`);
    }
    const printSrc = readDirSources('src/components/excel');
    assert.ok(printSrc.includes('buildPeriodAnalyticsReport'));
    assert.ok(printSrc.includes('biPeriodReport.semesterSummary'));
    assert.ok(printSrc.includes('biPeriodReport.yearlySummary'));
  });
  await test('Print preview and final print read the same report snapshot', () => {
    const view = fs.readFileSync(path.resolve(process.cwd(), 'src/components/excel/PrintSession.tsx'), 'utf8');
    assert.ok(view.includes('<MultiScreenPdfModal {...snapshot}'));
    assert.ok(view.includes('<PrintDocumentView {...snapshot}'));
    assert.ok(view.includes('await document.fonts.ready'));
    assert.ok(!view.includes('setTimeout('));
  });

}
