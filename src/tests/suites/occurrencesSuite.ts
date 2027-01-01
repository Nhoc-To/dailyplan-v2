import { calculateAcademicWeek, formatWeekLabel, getWeekInfoByOffset } from '../../utils/dateUtils.js';
import { periodAtDate, resolveSemesterDates } from '../../utils/periodRangeResolver.js';
import { exportRows } from '../../utils/exportRows.js';
import { DEFAULT_SCHEDULES } from '../../utils/defaults.js';
import { changeOverride, makeChange, emptyRows } from '../../services/planChanges.js';
import { computeActiveTaskDates, syncSchedulesToWeek } from '../../services/scheduleSync.js';
import { buildPeriodAnalyticsReport, collectTasksForPeriod } from '../../utils/periodAnalytics.js';
import { buildSemesterYearlyEntities, linkSubjectGoals } from '../../utils/scheduleYearlySync.js';
import assert from 'node:assert';
import { test } from '../testHarness.js';

export async function runOccurrencesSuite() {
  const base = DEFAULT_SCHEDULES[0];
  const subject = { ...base.subjects[0], classType: 'online' as const, onlineUrl: 'https://example.org' };
  const single = { ...base, subjects: [subject] };
  await test('Calendar periods and ISO terms use the year of their own reference date', () => {
    const today = '2027-01-01';
    assert.deepEqual(periodAtDate('week', today), { periodType: 'week', weekNumber: 53, year: 2026 });
    assert.deepEqual(periodAtDate('month', today), { periodType: 'month', month: 1, year: 2027 });
    assert.deepEqual(periodAtDate('quarter', today), { periodType: 'quarter', quarter: 1, year: 2027 });
    assert.deepEqual(periodAtDate('year', '2024-12-31'), { periodType: 'year', year: 2024 });
    for (const academicYear of ['2026-2027', '2027-2028']) {
      const s = { ...single, academicYear, startWeek: 1, endWeek: 53 };
      assert.deepEqual(resolveSemesterDates(s, 2027), { startISO: '2027-01-04', endISO: '2028-01-02' });
      assert.equal(collectTasksForPeriod({ periodType: 'semester', year: 2027 }, [], [s]).length, 52);
      assert.equal(collectTasksForPeriod({ periodType: 'semester', year: 2027 }, [], [{ ...s, startWeek: 53 }]).length, 0);
      assert.equal(resolveSemesterDates(s, 2027, '2027-01-04').endISO, '2028-01-09');
    }
  });
  await test('Attendance includes personal absences, excludes school cancellations and warns at exactly 20%', () => {
    let s = { ...single, startDate: '2027-01-04', endWeek: 11 };
    const stats = () => buildPeriodAnalyticsReport({ periodType: 'semester', year: 2027 }, [], [], [], [s])
      .semesterSummary!.subjectStats[0];
    for (const w of [1, 2, 3]) {
      s = { ...s, weekScheduleOverrides: { ...s.weekScheduleOverrides, [w]: [{ subjectId: subject.id,
        weekNumber: w, year: 2027, status: w === 3 ? 'suspended_by_school' : 'absent_personal' }] } };
      if (w === 2) {
        assert.equal(stats().totalSessions, 11);
        assert.equal(stats().absenceRate, 18);
        assert.equal(stats().isWarning, false);
      }
    }
    assert.equal(stats().totalSessions, 10);
    assert.equal(stats().absenceRate, 20);
    assert.equal(stats().isWarning, true);
  });
  await test('Semester stays on Monday-to-Sunday weeks without repeating after week 52', () => {
    const day = '2027-01-03';
    const week = (offset: number) => getWeekInfoByOffset(new Date(day), offset, day, 'HK2', 'both', 2);
    assert.equal(week(0).startDate, '2026-12-28');
    assert.equal(week(0).endDate, day);
    assert.equal(formatWeekLabel(week(0)), 'Tuần 1 (HK2)  |  Tuần 53/53 · 2026');
    assert.equal(formatWeekLabel(week(1)), 'Tuần 2 (HK2)  |  Tuần 1/52 · 2027');
    assert.equal(week(-1).academicWeekNumber, undefined);
    assert.equal(week(-1).semesterStatus, 'before');
    assert.equal(week(2).semesterStatus, 'after');
    assert.equal(calculateAcademicWeek('2027-12-27', day), 53);
    assert.equal(calculateAcademicWeek('2026-12-27', day), 0);
    assert.equal(formatWeekLabel({ ...week(0), displayWeekMode: 'iso' }), 'Tuần 53/53 · 2026');
  });
  await test('Week mode covers whole first week, exact dates cut days off, report and export agree', () => {
    const pinned = { ...single, applyMode: 'week' as const, startDate: '2027-01-06', endWeek: 2 };
    const exact = { ...pinned, applyMode: 'date' as const, endDate: '2027-01-13' };
    assert.deepEqual(resolveSemesterDates(pinned, 2026), { startISO: '2027-01-04', endISO: '2027-01-17' });
    assert.equal(syncSchedulesToWeek([pinned], [], 1, 2027, 49).length, 1);
    assert.equal(syncSchedulesToWeek([exact], [], 1, 2027, 49).length, 0);
    assert.equal(syncSchedulesToWeek([pinned], [], 1, 2028, 1).length, 0);
    assert.equal(syncSchedulesToWeek([pinned], [], 53, 2026, 1).length, 0);
    for (const s of [pinned, exact]) {
      const report = collectTasksForPeriod({ periodType: 'semester', year: 2026 }, [], [s], '2026-09-01');
      const exported = exportRows({ ...emptyRows(), schedules: [s] });
      assert.deepEqual(exported.map(t => t.id), report.map(t => t.id));
      assert.equal(report.length, s === pinned ? 2 : 1);
    }
  });
  const ov = { subjectId: subject.id, weekNumber: 2, year: 2026 };
  await test('T04 local semester anchors, same names, forced offline and separate goal IDs', () => {
    const first = { ...single, startDate: '2026-01-05', endDate: '2026-01-31',
      subjects: [{ ...subject, frequency: 'odd' as const }] };
    const other = { ...first, id: 'new', startDate: '2025-12-29', subjects: [{ ...first.subjects[0], scheduleId: 'new' }] };
    const changed = changeOverride(first, subject.id, 2, 2026, { ...ov, status: 'switch_to_offline' });
    const rows = syncSchedulesToWeek([changed, other], [], 2, 2026, 4);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].classType, 'theory');
    assert.equal(rows[0].subjectOnlineUrl, undefined);
    const a = buildSemesterYearlyEntities(first, [], []);
    const b = buildSemesterYearlyEntities(other, [a.areaToSave!], a.categoriesToSave);
    assert.notEqual(a.categoriesToSave[0].id, b.categoriesToSave[0].id);
    const goals = [...a.categoriesToSave, ...b.categoriesToSave];
    const year = collectTasksForPeriod({ year: 2026, periodType: 'year' }, [], [changed, other]);
    assert.equal(new Set(linkSubjectGoals(year, goals).map(t => t.categoryId)).size, 2);
    assert.deepEqual(year.map(t => t.id), collectTasksForPeriod({ year: 2026, periodType: 'year' }, rows, [changed, other]).map(t => t.id));
  });
  await test('T05 independent makeups survive reorder, preserve a unique legacy check and keep base cancellation', () => {
    const off = changeOverride(single, subject.id, 2, 2026, { ...ov, status: 'suspended_by_school' });
    const fri = { ...ov, status: 'makeup' as const, makeUpDay: 'fri' as const, makeUpStartTime: '07:00', makeUpEndTime: '08:00' };
    const both = changeOverride(changeOverride(off, subject.id, 2, 2026, fri), subject.id, 2, 2026, { ...fri, makeUpDay: 'sat' });
    const rows = syncSchedulesToWeek([both], [], 2, 2026);
    const completed = { ...rows.find(t => t.dayType === 'fri')!, isCompleted: true };
    both.weekScheduleOverrides![2].reverse();
    const ids = syncSchedulesToWeek([both], [completed], 2, 2026);
    assert.deepEqual(ids.filter(t => t.isCompleted).map(t => t.id), [completed.id]);
    const legacy = { ...completed, id: completed.id.split('-slot-')[0] + '-0', makeupId: undefined };
    assert.deepEqual(syncSchedulesToWeek([both], [legacy], 2, 2026).filter(t => t.isCompleted).map(t => t.dayType), ['fri']);
    const one = changeOverride(both, subject.id, 2, 2026, null, completed.makeupId);
    const change = makeChange({ ...emptyRows(), schedules: [both], tasks: [completed] },
      { title: 'Bỏ bù', actionType: 'update', put: { schedules: [one] } });
    assert.equal(change.before.tasks.length, 1);
    assert.equal(change.after.tasks.length, 0);
    const dates = computeActiveTaskDates([], [one], 2026);
    assert.ok(!dates.includes('2026-01-05') && dates.includes('2026-01-10'));
    assert.ok(computeActiveTaskDates([], [one], 2027).includes('2027-01-11'));
    const urgent = { ...completed, dayType: 'urgent' as const, dateStr: undefined, isFromSchedule: false };
    const result = buildPeriodAnalyticsReport({ periodType: 'week', year: 2026, weekNumber: 2 }, [urgent], [], [], [one]);
    assert.equal(result.productivity.totalTasks, 1);
    assert.equal(result.sourceBreakdown.schoolBreaks, 1);
    assert.equal(result.sourceBreakdown.undated, 1);
    assert.equal(collectTasksForPeriod({ periodType: 'month', year: 2026, month: 1 }, [urgent]).length, 0);
  });
  await test('T07 one-hour Mondays across a year never overload a single day', () => {
    const report = buildPeriodAnalyticsReport({ year: 2026, periodType: 'year' }, [], [], [], [single]);
    assert.ok(report.productivity.totalTasks > 45);
    assert.equal(report.productivity.overloadedDays.length, 0);
  });
}
