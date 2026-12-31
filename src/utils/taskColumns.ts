import { Area, Category, GridTask } from '../types/domain';
import { getDateStrForTask } from './dateUtils';

const DAY_LABELS: Record<string, string> = {
  urgent: 'Việc gấp',
  mon: 'Thứ Hai',
  tue: 'Thứ Ba',
  wed: 'Thứ Tư',
  thu: 'Thứ Năm',
  fri: 'Thứ Sáu',
  sat: 'Thứ Bảy',
  sun: 'Chủ Nhật',
};

export const taskHeaders = [
    'Tuần',
    'Năm',
    'Ngày',
    'Thứ',
    'Giờ BĐ',
    'Giờ KT',
    'Công việc / Môn học',
    'Lĩnh vực',
    'Phân loại',
    'Trạng thái',
    'Nguồn',
    'Phòng / Ghi chú',
  ];

export function taskValues(categories: Category[], areas: Area[]) {
  const catMap = new Map(categories.map(c => [c.id, c]));
  const areaMap = new Map(areas.map(a => [a.id, a]));

  return (task: GridTask) => {
    const cat = catMap.get(task.categoryId);
    const area = areaMap.get(task.areaId || cat?.areaId || '');
    const dateStr = getDateStrForTask(task) || '';
    const noteParts = [task.subjectRoom, task.subjectTeacher, task.subjectOnlineUrl].filter(Boolean);

    return [
      String(task.weekNumber ?? ''),
      String(task.year ?? ''),
      dateStr,
      DAY_LABELS[task.dayType] || task.dayType,
      task.startTime === '--:--' ? '' : task.startTime || '',
      task.endTime === '--:--' ? '' : task.endTime || '',
      task.title.trim(),
      area?.name || '',
      cat?.name || '',
      task.isSuspendedInstance ? (task.absence === 'personal' ? 'Vắng cá nhân' : 'Trường cho nghỉ') : task.isCompleted ? 'Hoàn thành' : 'Chưa xong',
      task.isFromSchedule ? 'Thời khóa biểu' : 'Kế hoạch cá nhân',
      noteParts.join(' • '),
    ];
  };
}
