import assert from 'node:assert';
import { getISOWeek, getWeekInfoByOffset, calculateAcademicWeek } from '../../utils/dateUtils.js';
import { invalidWeekToken, parseCustomWeeksString, formatWeeksList, generateEvenWeeks, generateOddWeeks, STREAMLINED_CLASS_TYPES, detectScheduleConflicts } from '../../utils/scheduleUtils.js';
import { DEFAULT_SCHEDULES, TaskService } from '../../services/taskService.js';
import { classMeetingUrl } from '../../utils/urlUtils.js';
import { changeOverride } from '../../services/planChanges.js';
import { readPlan } from '../../services/planSchema.js';
import { Schedule } from '../../types/domain.js';
import { test } from '../testHarness.js';


export async function runScheduleOverridesSuite(): Promise<void> {
  console.log('\n🚀 12. Testing V2 Standardization & Schedule Overrides (FR-02, FR-03, FR-10, FR-11):');
  await test('parseCustomWeeksString accurately parses ranges and comma-delimited strings', () => {
    assert.deepStrictEqual(parseCustomWeeksString(''), []);
    assert.deepStrictEqual(parseCustomWeeksString('2abc, 3.5, 54'), []);
    for (const token of ['0', '54', '5-2', '2abc', '3.5', '3-54']) assert.equal(invalidWeekToken(token, 1, 53), token);
    assert.equal(invalidWeekToken('2, 2, 50 – 55', 2, 55), undefined);
    assert.deepEqual(parseCustomWeeksString('2, 2, 53–55', 55), [2, 53, 54, 55]);
    assert.deepEqual(generateOddWeeks(52, 55), [53, 55]);
    assert.deepStrictEqual(parseCustomWeeksString('52-99999999999999999999999999'), [52, 53]);
    assert.deepStrictEqual(parseCustomWeeksString('6, 8-10, 15'), [6, 8, 9, 10, 15]);
    assert.deepStrictEqual(parseCustomWeeksString('1-3; 5'), [1, 2, 3, 5]);
    assert.deepStrictEqual(parseCustomWeeksString('12 - 14'), [12, 13, 14]);
  });
  await test('syncSchedulesToWeek handles frequency (even/odd/custom) and onlineWeeks', () => {
    const testSchedule: Schedule = {
      id: 'sch-freq-test',
      name: 'Lịch kiểm thử tần suất',
      startWeek: 1,
      endWeek: 20,
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      subjects: [
        {
          id: 'sub-even',
          scheduleId: 'sch-freq-test',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Môn tuần chẵn',
          code: 'EV101',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:15',
          room: 'A1-101',
          teacher: 'Thầy Chẵn',
          classType: 'theory',
          frequency: 'even',
        },
        {
          id: 'sub-custom',
          scheduleId: 'sch-freq-test',
          dayType: 'tue',
          sessionType: 'morning',
          name: 'Môn thực hành tuần 2, 4',
          code: 'PR102',
          periods: '4-6',
          startTime: '09:30',
          endTime: '11:45',
          room: 'Lab-2',
          teacher: 'Cô Lab',
          classType: 'practice',
          frequency: 'custom',
          customWeeks: [2, 4],
          onlineWeeks: [4],
        },
      ],
    };

    // Week 1 (odd): sub-even and sub-custom should NOT generate
    const week1Tasks = TaskService.syncSchedulesToWeek([testSchedule], [], 1, 2026);
    assert.strictEqual(week1Tasks.length, 0);

    // Week 2 (even): both sub-even and sub-custom (customWeeks [2, 4]) should generate
    const week2Tasks = TaskService.syncSchedulesToWeek([testSchedule], [], 2, 2026);
    assert.strictEqual(week2Tasks.length, 2);
    const subCustomW2 = week2Tasks.find(t => t.scheduleSubjectId === 'sub-custom');
    assert.strictEqual(subCustomW2?.classType, 'practice'); // Not online in week 2

    // Week 4 (even): both generate, sub-custom is in onlineWeeks [4] so classType becomes online
    const week4Tasks = TaskService.syncSchedulesToWeek([testSchedule], [], 4, 2026);
    assert.strictEqual(week4Tasks.length, 2);
    const subCustomW4 = week4Tasks.find(t => t.scheduleSubjectId === 'sub-custom');
    assert.strictEqual(subCustomW4?.classType, 'online');
  });
  await test('B-Learning full lifecycle: formatWeeksList, even/odd generator, classType blearning and ad-hoc online overrides', () => {
    // 1. Utilities test
    assert.strictEqual(formatWeeksList([2, 3, 4, 6, 8]), '2-4, 6, 8');
    assert.deepStrictEqual(generateEvenWeeks(1, 6), [2, 4, 6]);
    assert.deepStrictEqual(generateOddWeeks(1, 6), [1, 3, 5]);
    assert.ok(STREAMLINED_CLASS_TYPES.some(c => c.type === 'blearning'));

    // 2. Schedule with B-Learning subject
    const blearningSchedule: Schedule = {
      id: 'sch-blearning',
      name: 'Lịch học B-Learning',
      startWeek: 1,
      endWeek: 10,
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      weekScheduleOverrides: {
        3: [{ subjectId: 'sub-blearn', weekNumber: 3, year: 2026, status: 'switch_to_online' }],
        4: [{ subjectId: 'sub-blearn', weekNumber: 4, year: 2026, status: 'switch_to_offline' }],
      },
      subjects: [
        {
          id: 'sub-blearn',
          scheduleId: 'sch-blearning',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Kỹ nghệ phần mềm',
          code: 'SE3001',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:15',
          room: 'B1-302',
          teacher: 'TS. Phan Văn B',
          classType: 'blearning',
          onlineWeeks: [2, 4],
          onlineUrl: 'https://teams.microsoft.com/l/meetup-join/123456',
        },
      ],
    };

    // Week 1 (offline by default for blearning):
    const w1Tasks = TaskService.syncSchedulesToWeek([blearningSchedule], [], 1, 2026);
    assert.strictEqual(w1Tasks.length, 1);
    assert.strictEqual(w1Tasks[0].classType, 'theory');
    assert.strictEqual(w1Tasks[0].subjectRoom, 'B1-302');
    assert.ok(w1Tasks[0].title.includes('B1-302'));

    // Week 2 (online week in onlineWeeks):
    const w2Tasks = TaskService.syncSchedulesToWeek([blearningSchedule], [], 2, 2026);
    assert.strictEqual(w2Tasks.length, 1);
    assert.strictEqual(w2Tasks[0].classType, 'online');
    assert.strictEqual(w2Tasks[0].subjectRoom, 'Học Online');
    assert.ok(w2Tasks[0].title.includes('[B-LEARNING ONLINE]'));

    // Week 3 (ad-hoc switch_to_online override on an offline week):
    const w3Tasks = TaskService.syncSchedulesToWeek([blearningSchedule], [], 3, 2026);
    assert.strictEqual(w3Tasks.length, 1);
    assert.strictEqual(w3Tasks[0].classType, 'online');
    assert.strictEqual(w3Tasks[0].subjectRoom, 'Học Online');

    // Week 4 (ad-hoc switch_to_offline override on a scheduled online week):
    const w4Tasks = TaskService.syncSchedulesToWeek([blearningSchedule], [], 4, 2026);
    assert.strictEqual(w4Tasks.length, 1);
    assert.strictEqual(w4Tasks[0].classType, 'theory');
    assert.strictEqual(w4Tasks[0].subjectRoom, 'B1-302');
  });
  await test('Weekly links, rooms and makeup sessions stay independent after backup and reset', () => {
    const base = DEFAULT_SCHEDULES[0];
    const subject = { ...base.subjects[0], classType: 'blearning' as const, onlineWeeks: [2], onlineUrl: 'https://meet.example.org/base' };
    const schedule = { ...base, subjects: [subject] };
    const key = { subjectId: subject.id, weekNumber: 1, year: 2027 };
    const link = classMeetingUrl(' meet.example.org/week?code=1 ');
    assert.strictEqual(link, 'https://meet.example.org/week?code=1');
    for (const bad of ['javascript:alert(1)', 'file:///tmp/a.org', 'https://user:pass@example.org', 'abc xyz']) {
      assert.strictEqual(classMeetingUrl(bad), undefined);
    }
    const changed = changeOverride(schedule, subject.id, 1, 2027, { ...key, status: 'switch_to_online', onlineUrl: link });
    const added = changeOverride(changed, subject.id, 1, 2027, { ...key, status: 'makeup', id: 'makeup1',
      makeUpDay: 'fri', makeUpStartTime: '10:00', makeUpEndTime: '11:00', makeUpOnline: false, overrideRoom: 'A3' });
    const raw = JSON.stringify({ areas: [], categories: [], tasks: [], schedules: [added] });
    assert.throws(() => readPlan(JSON.parse(raw.replace(link!, 'javascript:alert(1)'))), /onlineUrl/);
    const saved = readPlan(JSON.parse(raw)).schedules[0];
    const week = (s: Schedule, n = 1) => TaskService.syncSchedulesToWeek([s], [], n, 2027);
    const [lesson, makeup] = week(saved);
    assert.strictEqual(lesson.subjectOnlineUrl, link);
    assert.strictEqual(makeup.classType, 'theory');
    assert.strictEqual(makeup.subjectRoom, 'A3');
    assert.strictEqual(makeup.subjectOnlineUrl, undefined);
    assert.strictEqual(week(saved, 2)[0].subjectOnlineUrl, subject.onlineUrl);
    const reset = changeOverride(saved, subject.id, 1, 2027, null);
    assert.strictEqual(week(reset)[0].subjectOnlineUrl, undefined);
    assert.strictEqual(week(reset).length, 2);
    const room = changeOverride(reset, subject.id, 2, 2027, { ...key, status: 'switch_to_offline', overrideRoom: 'C5' });
    assert.strictEqual(week(room, 2)[0].subjectRoom, 'C5');
    assert.strictEqual(week(room, 2)[0].subjectOnlineUrl, undefined);
  });
  await test('detectScheduleConflicts accurately detects overlapping classes on same day and excludes completed/suspended items', () => {
    const sampleItems = [
      // 1. Hai môn trùng giờ vào sáng thứ Hai:
      { id: 't1', dayType: 'mon', startTime: '08:00', endTime: '10:00', title: 'Toán rời rạc' },
      { id: 't2', dayType: 'mon', startTime: '09:30', endTime: '11:30', title: 'Lập trình C++' },
      // 3. Môn không trùng giờ vào chiều thứ Hai:
      { id: 't3', dayType: 'mon', startTime: '13:00', endTime: '15:00', title: 'Thể dục' },
      // 4. Môn vào sáng thứ Ba cùng khung giờ với t1 nhưng khác ngày (không trùng):
      { id: 't4', dayType: 'tue', startTime: '08:00', endTime: '10:00', title: 'Vật lý 1' },
      // 5. Môn trùng giờ với t1 nhưng đã completed (không tính là xung đột hoạt động):
      { id: 't5', dayType: 'mon', startTime: '08:30', endTime: '09:30', title: 'Bài tập cũ', isCompleted: true },
      // 6. Môn trùng giờ nhưng đã báo nghỉ (suspended):
      { id: 't6', dayType: 'mon', startTime: '08:00', endTime: '10:00', title: 'Môn nghỉ', isSuspendedInstance: true },
    ];

    const conflicts = detectScheduleConflicts(sampleItems);

    // t1 và t2 phải bị đánh dấu xung đột
    assert.ok(conflicts.has('t1'));
    assert.ok(conflicts.has('t2'));

    const t1Conflicts = conflicts.get('t1')!;
    assert.strictEqual(t1Conflicts.length, 1);
    assert.strictEqual(t1Conflicts[0].conflictingTaskId, 't2');
    assert.strictEqual(t1Conflicts[0].overlapStart, '09:30');
    assert.strictEqual(t1Conflicts[0].overlapEnd, '10:00');

    // t3, t4, t5, t6 không được có xung đột
    assert.strictEqual(conflicts.has('t3'), false);
    assert.strictEqual(conflicts.has('t4'), false);
    assert.strictEqual(conflicts.has('t5'), false);
    assert.strictEqual(conflicts.has('t6'), false);
  });
  await test('syncSchedulesToWeek handles B-Learning schedule and single-week online/offline overrides', () => {
    const blearningSchedule: Schedule = {
      id: 'sch-blearning',
      name: 'Lịch học B-Learning',
      startWeek: 1,
      endWeek: 15,
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      subjects: [
        {
          id: 'sub-blearning-1',
          scheduleId: 'sch-blearning',
          dayType: 'tue',
          sessionType: 'morning',
          name: 'Kỹ thuật Lập trình',
          code: 'CS102',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:30',
          room: 'B1-302',
          teacher: 'TS. Nguyễn Văn A',
          classType: 'blearning',
          onlineUrl: 'https://teams.microsoft.com/l/meetup/123',
          onlineWeeks: [2, 4, 6],
        },
      ],
      weekScheduleOverrides: {
        3: [
          {
            subjectId: 'sub-blearning-1',
            weekNumber: 3,
            year: 2026,
            status: 'switch_to_online',
          },
        ],
        4: [
          {
            subjectId: 'sub-blearning-1',
            weekNumber: 4,
            year: 2026,
            status: 'switch_to_offline',
          },
        ],
      },
    };

    // Week 1: Regular in-person session
    const w1 = TaskService.syncSchedulesToWeek([blearningSchedule], [], 1, 2026);
    assert.strictEqual(w1.length, 1);
    assert.strictEqual(w1[0].classType, 'theory');
    assert.strictEqual(w1[0].subjectRoom, 'B1-302');

    // Week 2: Configured online week in onlineWeeks [2, 4, 6]
    const w2 = TaskService.syncSchedulesToWeek([blearningSchedule], [], 2, 2026);
    assert.strictEqual(w2.length, 1);
    assert.strictEqual(w2[0].classType, 'online');
    assert.strictEqual(w2[0].subjectRoom, 'Học Online');
    assert.ok(w2[0].title.includes('[B-LEARNING ONLINE]'));

    // Week 3: In-person by default, but overridden to online via switch_to_online
    const w3 = TaskService.syncSchedulesToWeek([blearningSchedule], [], 3, 2026);
    assert.strictEqual(w3.length, 1);
    assert.strictEqual(w3[0].classType, 'online');
    assert.strictEqual(w3[0].subjectRoom, 'Học Online');

    // Week 4: Configured online week, but overridden to offline via switch_to_offline
    const w4 = TaskService.syncSchedulesToWeek([blearningSchedule], [], 4, 2026);
    assert.strictEqual(w4.length, 1);
    assert.strictEqual(w4[0].classType, 'theory');
    assert.strictEqual(w4[0].subjectRoom, 'B1-302');
  });
  await test('syncSchedulesToWeek applies weekScheduleOverrides (suspended, absent, makeup classes)', () => {
    const overrideSchedule: Schedule = {
      id: 'sch-override-test',
      name: 'Lịch có ngoại lệ tuần',
      startWeek: 1,
      endWeek: 15,
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      subjects: [
        {
          id: 'sub-main',
          scheduleId: 'sch-override-test',
          dayType: 'wed',
          sessionType: 'morning',
          name: 'Hệ điều hành',
          code: 'IT3040',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:15',
          room: 'B1-201',
          teacher: 'Thầy HĐH',
          classType: 'theory',
        },
      ],
      weekScheduleOverrides: {
        5: [
          {
            subjectId: 'sub-main',
            weekNumber: 5,
            year: 2026,
            status: 'suspended_by_school',
          },
          {
            subjectId: 'sub-main',
            weekNumber: 5,
            year: 2026,
            status: 'makeup',
            makeUpDay: 'sat',
            makeUpStartTime: '13:00',
            makeUpEndTime: '15:15',
            overrideRoom: 'C2-401',
          },
        ],
      },
    };

    // In week 5: sub-main should be marked as suspended, and a makeup class should be added on Saturday
    const week5Tasks = TaskService.syncSchedulesToWeek([overrideSchedule], [], 5, 2026);
    assert.strictEqual(week5Tasks.length, 2);

    const suspendedTask = week5Tasks.find(t => t.scheduleSubjectId === 'sub-main' && !t.isMakeUpClass);
    assert.ok(suspendedTask);
    assert.strictEqual(suspendedTask.isSuspendedInstance, true);
    assert.strictEqual(suspendedTask.classType, 'suspended');
    assert.ok(suspendedTask.title.includes('[NGHỈ]'));

    const makeupTask = week5Tasks.find(t => t.isMakeUpClass);
    assert.ok(makeupTask);
    assert.strictEqual(makeupTask.dayType, 'sat');
    assert.strictEqual(makeupTask.startTime, '13:00');
    assert.strictEqual(makeupTask.endTime, '15:15');
    assert.strictEqual(makeupTask.subjectRoom, 'C2-401');
    assert.ok(makeupTask.title.includes('[HỌC BÙ]'));
  });
  await test('TC-01, TC-02, TC-03, TC-04: Alternate weeks Theory/Practice, conflict false-positive elimination, and overrides', () => {
    // TC-01: All-in-One Alternation
    const alternatingSchedule: Schedule = {
      id: 'sch-alt-test',
      name: 'Lịch môn xen kẽ LT và TH',
      startWeek: 1,
      endWeek: 15,
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      subjects: [
        {
          id: 'sub-alt-1',
          scheduleId: 'sch-alt-test',
          dayType: 'wed',
          sessionType: 'morning',
          name: 'Cấu trúc Dữ liệu & Giải thuật',
          code: 'IT3010',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:30',
          room: 'A2-101',
          teacher: 'TS. Lê Văn C',
          classType: 'theory',
          practiceRoom: 'Lab 402 - Nhà C',
          practiceWeeks: [2, 4, 6, 8, 10, 12, 14], // Tuần chẵn học Thực hành
        },
      ],
      weekScheduleOverrides: {
        5: [
          {
            subjectId: 'sub-alt-1',
            weekNumber: 5,
            year: 2026,
            status: 'switch_to_practice',
          },
        ],
        6: [
          {
            subjectId: 'sub-alt-1',
            weekNumber: 6,
            year: 2026,
            status: 'switch_to_theory',
          },
        ],
      },
    };

    // Week 1 (Tuần lẻ -> Lý thuyết tại A2-101)
    const w1 = TaskService.syncSchedulesToWeek([alternatingSchedule], [], 1, 2026);
    assert.strictEqual(w1.length, 1);
    assert.strictEqual(w1[0].classType, 'theory');
    assert.strictEqual(w1[0].subjectRoom, 'A2-101');
    assert.ok(w1[0].title.startsWith('[LT]'));

    // Week 2 (Tuần chẵn -> Thực hành tại Lab 402)
    const w2 = TaskService.syncSchedulesToWeek([alternatingSchedule], [], 2, 2026);
    assert.strictEqual(w2.length, 1);
    assert.strictEqual(w2[0].classType, 'practice');
    assert.strictEqual(w2[0].subjectRoom, 'Lab 402 - Nhà C');
    assert.ok(w2[0].title.startsWith('[TH]'));

    // TC-04: Single-week override switch_to_practice in week 5 (normally odd/theory)
    const w5 = TaskService.syncSchedulesToWeek([alternatingSchedule], [], 5, 2026);
    assert.strictEqual(w5.length, 1);
    assert.strictEqual(w5[0].classType, 'practice');
    assert.strictEqual(w5[0].subjectRoom, 'Lab 402 - Nhà C');
    assert.ok(w5[0].title.startsWith('[TH]'));

    // TC-04: Single-week override switch_to_theory in week 6 (normally even/practice)
    const w6 = TaskService.syncSchedulesToWeek([alternatingSchedule], [], 6, 2026);
    assert.strictEqual(w6.length, 1);
    assert.strictEqual(w6[0].classType, 'theory');
    assert.strictEqual(w6[0].subjectRoom, 'A2-101');
    assert.ok(w6[0].title.startsWith('[LT]'));

    // TC-02: Conflict false-positive elimination for odd vs even subjects on same slot
    const candidatesOddEven = [
      { id: 'sub-odd', dayType: 'thu', startTime: '07:00', endTime: '09:30', title: 'Toán rời rạc (LT)', frequency: 'odd' as const },
      { id: 'sub-even', dayType: 'thu', startTime: '07:00', endTime: '09:30', title: 'Thí nghiệm Mạng (TH)', frequency: 'even' as const },
    ];
    const conflictsOddEven = detectScheduleConflicts(candidatesOddEven);
    assert.strictEqual(conflictsOddEven.size, 0, 'Odd and Even week subjects should NEVER conflict');

    // TC-03: Genuine Conflict Retention for weekly vs odd subjects on same slot
    const candidatesWeeklyOdd = [
      { id: 'sub-weekly', dayType: 'thu', startTime: '07:00', endTime: '09:30', title: 'Triết học', frequency: 'weekly' as const },
      { id: 'sub-odd', dayType: 'thu', startTime: '07:00', endTime: '09:30', title: 'Toán rời rạc', frequency: 'odd' as const },
    ];
    const conflictsWeeklyOdd = detectScheduleConflicts(candidatesWeeklyOdd);
    assert.ok(conflictsWeeklyOdd.has('sub-weekly'), 'Weekly and Odd must report genuine conflict');
    assert.ok(conflictsWeeklyOdd.has('sub-odd'), 'Weekly and Odd must report genuine conflict');

    const slot = { dayType: 'wed', startTime: '08:00', endTime: '09:00' };
    assert.equal(detectScheduleConflicts([{ ...slot, id: 'a', endWeek: 3 }, { ...slot, id: 'b', startWeek: 4 }]).size, 0);
    assert.equal(detectScheduleConflicts([{ ...slot, id: 'a', endWeek: 3 }, { ...slot, id: 'b', startWeek: 3 }]).size, 2);
    // Disjoint customWeeks check
    const candidatesDisjointCustom = [
      { id: 'sub-c1', dayType: 'fri', startTime: '13:00', endTime: '15:00', title: 'Môn A', frequency: 'custom' as const, customWeeks: [1, 2, 3] },
      { id: 'sub-c2', dayType: 'fri', startTime: '13:00', endTime: '15:00', title: 'Môn B', frequency: 'custom' as const, customWeeks: [4, 5, 6] },
    ];
    assert.strictEqual(detectScheduleConflicts(candidatesDisjointCustom).size, 0, 'Disjoint customWeeks should NOT conflict');
  });
  await test('Dual Week Coordinate System (TC-01, TC-02, TC-03): Custom Week 1 Anchor and 52-week calendar preservation', () => {
    // TC-01: Mốc customWeek1StartDate = '2026-08-17' (Thứ Hai)
    const anchorDate = '2026-08-17';

    // Ngày 17/08/2026: Tuần 1 học kỳ, Tuần 34 ISO
    const w1Date = new Date('2026-08-17T00:00:00Z');
    const academicW1 = calculateAcademicWeek(w1Date, anchorDate);
    const isoW1 = getISOWeek(w1Date);
    assert.strictEqual(academicW1, 1, 'Day 2026-08-17 must be academic week 1');
    assert.strictEqual(isoW1.weekNumber, 34, 'Day 2026-08-17 must be ISO week 34');

    // Ngày 24/08/2026: Tuần 2 học kỳ, Tuần 35 ISO
    const w2Date = new Date('2026-08-24T00:00:00Z');
    const academicW2 = calculateAcademicWeek(w2Date, anchorDate);
    const isoW2 = getISOWeek(w2Date);
    assert.strictEqual(academicW2, 2, 'Day 2026-08-24 must be academic week 2');
    assert.strictEqual(isoW2.weekNumber, 35, 'Day 2026-08-24 must be ISO week 35');

    // TC-02: 51 tuần sau ngày mốc -> Tuần 52 học kỳ
    const w52Date = new Date(w1Date.getTime() + 51 * 7 * 86400000);
    const academicW52 = calculateAcademicWeek(w52Date, anchorDate);
    assert.strictEqual(academicW52, 52, '51 weeks after anchor must be academic week 52');

    // Tự động căn về Thứ Hai kể cả khi người dùng chọn ngày giữa tuần (ví dụ: Thứ Tư 2026-08-19)
    const midWeekAnchor = '2026-08-19';
    assert.strictEqual(calculateAcademicWeek('2026-08-17', midWeekAnchor), 1, 'Should align to Monday of the anchor week');
    assert.strictEqual(calculateAcademicWeek('2026-08-24', midWeekAnchor), 2, 'Next week should be week 2');

    // TC-03: getWeekInfoByOffset tích hợp mốc tuần và tên học kỳ
    const baseDate = new Date('2026-08-17T00:00:00Z');
    const infoWithAnchor = getWeekInfoByOffset(baseDate, 0, anchorDate, 'Học kỳ 1');
    assert.strictEqual(infoWithAnchor.academicWeekNumber, 1);
    assert.strictEqual(infoWithAnchor.semesterName, 'Học kỳ 1');
    assert.strictEqual(infoWithAnchor.weekNumber, 34);

    const infoWeek2 = getWeekInfoByOffset(baseDate, 1, anchorDate, 'Học kỳ 1');
    assert.strictEqual(infoWeek2.academicWeekNumber, 2);
    assert.strictEqual(infoWeek2.weekNumber, 35);
  });
}
