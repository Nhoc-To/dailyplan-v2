import type { ScheduleDraft } from './useScheduleDraft';
import { useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { exportRows, type ClassRange } from '../utils/exportRows';
import type { WeekInfo } from '../types/domain';
import type { ExportFile } from '../types/files';
import { TaskService } from '../services/taskService';
import { formatDateToISO } from '../utils/dateUtils';
import { formatTasksToCsv } from '../utils/csvExport';
import { exportTasksToIcs } from '../utils/icsExport';

export type ExportScope = 'week' | 'all';

interface UseFileExportProps {
  weekInfo: WeekInfo;
  scheduleDraft: ScheduleDraft;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
  flushEdits: () => Promise<boolean>;
  flushSettings: () => Promise<boolean>;
  handleClearHistory: () => void;
}

export function useFileExport({
  weekInfo, scheduleDraft,
  addToast,
  flushEdits, flushSettings, handleClearHistory,
}: UseFileExportProps) {
  const [showPdfModal, showPdf] = useState(false);
  const [chooseRange, setChooseRange] = useState<((range?: ClassRange) => void) | null>(null);
  const draftRef = useRef(scheduleDraft);
  useLayoutEffect(() => { draftRef.current = scheduleDraft; });
  const flush = useCallback(async (reason: 'export' | 'manual' | 'close' = 'export') => {
    if (document.querySelector('.lesson-dialog[open], .subject-dialog[open], .schedule-create-dialog[open], .week-anchor-dialog[open]')) return false;
    if (document.activeElement instanceof HTMLElement && document.activeElement.matches('.cell-input-title,.gantt-inline-input,.formula-input,.cat-name-inline-input,.cat-assessment-input')) {
      document.activeElement.blur();
    }
    if (!await flushEdits()) return false;
    const draft = draftRef.current;
    // Let the main process offer Stay / Discard once. Its timeout must not race a confirm dialog.
    if (draft.value && reason === 'close') return false;
    if (draft.value && reason === 'export' && !window.confirm('Lưu thay đổi của TKB “' + draft.value.name + '” trước khi tiếp tục?')) return false;
    return await draft.save() && await flushSettings();
  }, [flushEdits, flushSettings]);

  useEffect(() => window.api?.onFlushRequested(() => flush('close')), [flush]);

  const setShowPdfModal = useCallback(async (open: boolean) => {
    if (!open || await flush()) showPdf(open);
  }, [flush]);

  const handleImportBackup = useCallback(async () => {
    if (!window.api) {
      addToast('Mở ứng dụng DailyPlan trên máy tính để phục hồi dữ liệu.', 'info');
      return;
    }
    try {
      if (!await flush() || !await window.api.importFullBackup()) return;
      handleClearHistory();
      window.location.reload();
    } catch (error) {
      window.alert('Không thể hoàn tất phục hồi. ' + String(error));
    }
  }, [flush, handleClearHistory, addToast]);

  const handleManualSave = useCallback(async () => {
    if (await flush('manual')) {
      if (!scheduleDraft.value) addToast('Đã lưu thay đổi.', 'success');
    }
    else addToast('Chưa thể lưu. Hãy thử lại.', 'error');
  }, [flush, scheduleDraft.value, addToast]);

  const exportFile = useCallback(async (format: ExportFile['format'], scope: ExportScope = 'all') => {
    try {
      if (!await flush()) return;
      const week = scope === 'week';
      let payload: ExportFile = { format: 'json' };
      let note = '';
      if (format !== 'json') {
        const plan = await (window.api?.getFullBackup() ?? TaskService.exportFullBackup());
        let range: ClassRange | undefined;
        if (!week && plan.schedules.some(s => s.isActive && s.subjects.length && !s.startDate)) {
          range = await new Promise<ClassRange | undefined>(resolve => setChooseRange(() => resolve));
          setChooseRange(null);
          if (!range) return;
        }
        const tasks = exportRows(plan, week ? weekInfo : undefined, range);
        const { categories, areas } = plan;
        const cfg = plan.appearanceSettings?.notificationSettings;
        if (format === 'ics') {
          const count = tasks.filter(t => !t.dateStr).length;
          if (count) note = ' • ' + count + ' việc chưa ngày ở danh sách việc (VTODO)';
        }
        payload = format === 'xlsx' ? { format, week, content: (await import('../utils/xlsxExport')).exportTasksToXlsxBytes(tasks, categories, areas) } :
          format === 'csv' ? { format, week, content: formatTasksToCsv(tasks, categories, areas) } :
          { format, week, content: exportTasksToIcs(tasks, { leadMinutes: cfg?.leadMinutes, scheduleLeadMinutes: cfg?.scheduleLeadMinutes,
            calendarName: week ? 'DailyPlan V2 (Tuần)' : 'DailyPlan V2 (Toàn bộ)' }) };
      }
      if (window.api) {
        const result = await window.api.exportFile(payload);
        if (result.canceled) return;
        if (!result.success) throw new Error(result.error);
        addToast('Đã lưu ' + result.filePath + note, 'success');
        return;
      }
      const content = payload.format === 'json' ? JSON.stringify(await TaskService.exportFullBackup(), null, 2) :
        payload.format === 'xlsx' ? new Uint8Array(payload.content) : payload.content;
      const mime = { json: 'application/json', csv: 'text/csv;charset=utf-8', ics: 'text/calendar;charset=utf-8',
        xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
      const url = URL.createObjectURL(new Blob([content], { type: mime[format] }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'DailyPlan_' + (week ? 'Week_' : 'All_') + formatDateToISO(new Date()) + '.' + format;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      addToast('Đã tạo ' + link.download + note, 'success');
    } catch (error) {
      addToast('Không xuất được ' + format.toUpperCase() + '. ' + String(error), 'error');
    }
  }, [flush, weekInfo, addToast]);

  const handleSaveAs = useCallback(() => exportFile('json'), [exportFile]);
  const handleExportCsv = useCallback((scope?: ExportScope) => exportFile('csv', scope), [exportFile]);
  const handleExportXlsx = useCallback((scope?: ExportScope) => exportFile('xlsx', scope), [exportFile]);
  const handleExportIcs = useCallback((scope?: ExportScope) => exportFile('ics', scope), [exportFile]);

  return {
    showPdfModal,
    setShowPdfModal,
    chooseRange,
    handleManualSave,
    handleImportBackup,
    handleSaveAs,
    handleExportCsv,
    handleExportXlsx,
    handleExportIcs,
  };
}
