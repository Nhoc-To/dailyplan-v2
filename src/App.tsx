import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import { DayType, ColumnKeyType, NavigationTabType, GridTask } from './types/domain';
import { TaskService, computeActiveTaskDates } from './services/taskService';
import { ReportPeriodSelection } from './utils/periodAnalytics';
import { getDayColumnsForWeek, firstTeachingWeek, teachingWeekDates, semesterWeeks, calculateStats, calculateAcademicWeek, getISOWeek, getWeekDateRange } from './utils/dateUtils';
import { reorderColumnKeys, getPresetPalette, isSettingsDark, resolveEffectiveThemePalette } from './utils/themeApplier';
import { ExportRangeDialog } from './components/excel/ExportRangeDialog';
import { HeaderBar } from './components/layout/HeaderBar';
import { ApplicationMenuBar } from './components/layout/ApplicationMenuBar';
import { ExcelFormattingStrip } from './components/layout/ExcelFormattingStrip';
import { AppMainTabs } from './components/layout/AppMainTabs';
import { AppModalsHost } from './components/layout/AppModalsHost';
import { ToastMessage } from './components/common/Toast';
import { AppErrorBoundary } from './components/common/AppErrorBoundary';

import { useReportTargets } from './hooks/useReportTargets';
import { useWeekNavigation } from './hooks/useWeekNavigation';
import { useAppearanceSettings } from './hooks/useAppearanceSettings';
import { useActionHistory } from './hooks/useActionHistory';
import { useTaskClipboard } from './hooks/useTaskClipboard';
import { useAppKeyboardShortcuts } from './hooks/useAppKeyboardShortcuts';
import { useScheduleDraft } from './hooks/useScheduleDraft';
import { useFileExport } from './hooks/useFileExport';
import { useDesktopNotifications } from './hooks/useDesktopNotifications';
import { useTaskOperations } from './hooks/useTaskOperations';
import { useBatchTaskActions } from './hooks/useBatchTaskActions';
import { useFormulaBarSync } from './hooks/useFormulaBarSync';
import { useElectronMenuBridge } from './hooks/useElectronMenuBridge';

const WeekAnchorModal = lazy(() => import('./components/schedule/WeekAnchorModal'));
const PrintSession = lazy(() => import('./components/excel/PrintSession'));
const BentoAnalyticsDashboard = lazy(() => import('./components/analytics/BentoAnalyticsDashboard').then(m => ({ default: m.BentoAnalyticsDashboard })));

const ViewLoadingFallback: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 300, color: 'var(--text-muted)' }}>
    <div style={{ width: 28, height: 28, border: '2.5px solid rgba(56, 189, 248, 0.2)', borderTopColor: '#38bdf8', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite' }} />
  </div>
);

export const App: React.FC = () => {
  const yearView = React.useRef({ year: new Date().getFullYear(), quarter: 'all' as import('./types/domain').GoalQuarter, scrollTop: 0 });
  const [activeTab, setActiveTab] = useState<NavigationTabType>('weekly');
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [overrideModalTask, setOverrideModalTask] = useState<GridTask | null>(null);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((text: string, type: 'success' | 'error' | 'info') => {
    setToasts(prev => [...prev.filter(t => t.type === 'error').slice(-2), { id: crypto.randomUUID(), text, type }]);
  }, []);
  const removeToast = useCallback((id: string) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  const setReportTargets = useReportTargets(addToast);
  const appearance = useAppearanceSettings();
  const { settings: appearanceSettings, updateSettings: updateAppearanceSettings, isLmsMode, isInspectPicking, openLmsMode, closeLmsMode, toggleLmsMode, activeInspectTarget, setActiveInspectTarget, inspectPopover, setInspectPopover } = appearance;
  const theme: 'dark' | 'light' = isSettingsDark(appearanceSettings) ? 'dark' : 'light';

  const history = useActionHistory(addToast);
  const { rows, commit, writes } = history;
  const { areas, categories, schedules } = rows;
  const [anchorId, setAnchorId] = useState<string>();
  const fallbackAnchor = appearanceSettings.customWeek1StartDate;
  const selectedSchedule = appearanceSettings.weekScheduleId !== undefined
    ? schedules.find(s => s.id === appearanceSettings.weekScheduleId)
    : fallbackAnchor ? undefined : schedules.find(s => s.isActive && s.startDate);
  const weekNav = useWeekNavigation(selectedSchedule?.startDate || fallbackAnchor,
    selectedSchedule ? selectedSchedule.semester || selectedSchedule.name : appearanceSettings.semesterName,
    appearanceSettings.weekDisplayMode, selectedSchedule && semesterWeeks(selectedSchedule));
  const { today, selectedDateStr, weekInfo, handlePrevWeek, handleNextWeek, handleCurrentWeek, handleSelectDate } = weekNav;

  const [reportSelection, setReportSelection] = useState<ReportPeriodSelection>({
    periodType: 'week',
    weekNumber: Number(weekInfo.weekNumber),
    year: Number(weekInfo.year),
  });
  useEffect(() => {
    setReportSelection(prev =>
      prev.periodType === 'week'
        ? { periodType: 'week', weekNumber: Number(weekInfo.weekNumber), year: Number(weekInfo.year) }
        : prev
    );
  }, [weekInfo.weekNumber, weekInfo.year]);

  const allTasks = useMemo(() => TaskService.syncSchedulesToWeek(
    schedules, rows.tasks, weekInfo.weekNumber, weekInfo.year,
    fallbackAnchor ? calculateAcademicWeek(weekInfo.startDate, fallbackAnchor) : undefined
  ), [schedules, rows.tasks, weekInfo.weekNumber, weekInfo.year, weekInfo.startDate, fallbackAnchor]);

  const handleOpenScheduleOverride = useCallback((task: GridTask) => {
    setOverrideModalTask(task);
    setShowOverrideModal(true);
  }, []);

  const handleReorderColumns = useCallback(
    (sourceKey: ColumnKeyType, targetKey: ColumnKeyType) => {
      appearance.setColumnOrder(reorderColumnKeys(appearanceSettings.columnOrder || ['check', 'title', 'cat', 'time', 'timeEnd'], sourceKey, targetKey));
    },
    [appearanceSettings.columnOrder, appearance]
  );

  const weekTasks = useMemo(
    () => allTasks.filter(t => Number(t.weekNumber) === Number(weekInfo.weekNumber) && Number(t.year) === Number(weekInfo.year) && Boolean(t.title?.trim())),
    [allTasks, weekInfo.weekNumber, weekInfo.year]
  );
  const dayColumns = useMemo(() => getDayColumnsForWeek(weekInfo), [weekInfo]);
  const getDayInfo = useCallback((dt: DayType) => dayColumns.find(d => d.dayType === dt), [dayColumns]);
  const weekStats = useMemo(() => calculateStats(weekTasks), [weekTasks]);
  const configuredCurfewTime = appearanceSettings.notificationSettings?.curfewTime || '22:30';

  const ops = useTaskOperations({ rows, allTasks, weekTasks, weekInfo, configuredCurfewTime, commit, addToast });
  const clipboard = useTaskClipboard({ allTasks, weekNumber: weekInfo.weekNumber, year: weekInfo.year,
    saveRows: ops.saveRows, addToast });
  const batch = useBatchTaskActions({ allTasks, selectedTaskIds: clipboard.selectedTaskIds,
    clear: clipboard.handleClearSelection, weekInfo, commit, addToast });

  const formula = useFormulaBarSync({
    allTasks, weekTasks, activeCell: clipboard.activeCell, setActiveCell: clipboard.setActiveCell,
    setActiveCellText: clipboard.setActiveCellText, handleSaveTaskWithHistory: ops.handleSaveTaskWithHistory,
    saveRows: clipboard.saveRows, categories, weekInfo,
  });

  const scheduleDraft = useScheduleDraft(schedules, ops.handleSaveScheduleWithHistory, addToast);
  const openWeekAnchor = (scheduleId?: string) => {
    if (scheduleDraft.value) return addToast('Hãy lưu bản nháp TKB trước khi đổi mốc học kỳ.', 'info');
    setAnchorId(scheduleId ?? selectedSchedule?.id ?? '');
  };
  const exporter = useFileExport({
    weekInfo,
    scheduleDraft, addToast, flushEdits: writes.flush, flushSettings: appearance.flushSettings, handleClearHistory: history.handleClearHistory,
  });

  useEffect(() => {
    clipboard.handleClearSelection();
  }, [activeTab, weekInfo.year, weekInfo.weekNumber, clipboard.handleClearSelection]);

  const handleTabChange = useCallback((tab: NavigationTabType, target?: string) => {
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
    clipboard.setSelectedTaskIds(new Set());
    if (target && tab === 'yearly') {
      yearView.current.quarter = 'all';
      document.querySelector<HTMLButtonElement>('.yearly-quarter-chip')?.click();
    }
    if (target) setReportTargets([target]);
    setActiveTab(tab);
  }, [clipboard, setReportTargets]);

  useEffect(() => {
    if (typeof document !== 'undefined') document.body.classList.toggle('lms-edit-active', isInspectPicking);
  }, [isInspectPicking]);

  const liveActiveTarget = inspectPopover?.target || (isLmsMode ? activeInspectTarget : null);
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (liveActiveTarget) document.body.setAttribute('data-lms-active-target', liveActiveTarget);
    else document.body.removeAttribute('data-lms-active-target');
    return () => document.body.removeAttribute('data-lms-active-target');
  }, [liveActiveTarget]);

  const isCompactHeader = Boolean(appearanceSettings.compactHeader || appearanceSettings.uiVisibility?.showFormulaStrip === false);
  const toggleCompactHeader = useCallback(() => {
    const next = !isCompactHeader;
    updateAppearanceSettings({ compactHeader: next, uiVisibility: { ...(appearanceSettings.uiVisibility || {}), showFormulaStrip: !next } });
  }, [isCompactHeader, appearanceSettings.uiVisibility, updateAppearanceSettings]);

  const handleApplyHarmonicColors = useCallback((colors: string[]) => {
    if (!colors?.length) return;
    const nextAreas = areas.map((a, idx) => ({ ...a, color: colors[idx % colors.length] }));
    const nextCats = categories.map(c => {
      const m = nextAreas.find(a => a.id === c.areaId);
      return m ? { ...c, color: m.color } : c;
    });
    void commit({ title: 'Đổi bảng màu mục tiêu', targetType: 'yearly_area', actionType: 'update',
      put: { areas: nextAreas, categories: nextCats } });
  }, [areas, categories, commit]);

  const handleToggleTheme = useCallback(() => {
    const currentlyDark = isSettingsDark(appearanceSettings);
    const targetPal = getPresetPalette(currentlyDark ? 'morandi-pastel' : 'cyber-slate');
    updateAppearanceSettings({
      themePreset: appearanceSettings.themePreset === 'custom' ? 'custom' : currentlyDark ? 'morandi-pastel' : 'cyber-slate',
      appBgColor: targetPal.bgApp, cardBgColor: targetPal.bgCard, headerBgColor: targetPal.bgHeader,
      textMainColor: targetPal.textMain, textMutedColor: targetPal.textMuted, borderColor: targetPal.borderColor,
      ...(appearanceSettings.appBgMode === 'gradient' ? { appBgGradientEnd: targetPal.bgSubtle } : {}),
    });
  }, [appearanceSettings, updateAppearanceSettings]);

  const todayNotificationTasks = useMemo(() => {
    const { weekNumber: tw, year: ty } = getISOWeek(new Date());
    const todayAcad = fallbackAnchor ? calculateAcademicWeek(getWeekDateRange(tw, ty).startDate, fallbackAnchor) : undefined;
    return TaskService.syncSchedulesToWeek(schedules, allTasks, tw, ty, todayAcad);
  }, [allTasks, schedules, fallbackAnchor, today]);

  const overlayPalette = useMemo(() => {
    const p = resolveEffectiveThemePalette(appearanceSettings);
    return { isDark: p.isDark, bgCard: p.bgCard, textMain: p.textMain, textMuted: p.textMuted, borderColor: p.borderColor, accent: p.accent };
  }, [appearanceSettings]);

  const notif = useDesktopNotifications({
    today,
    tasks: todayNotificationTasks,
    onSaveTask: ops.handleSaveTaskWithHistory,
    onSaveBatchTasks: tasks => commit({ title: 'Dời việc muộn sang sáng mai', actionType: 'move', put: { tasks } }),
    onShowToast: msg => addToast(msg, 'info'),
    onOpenSettings: () => setShowNotificationCenter(true),
    onUpdateNotificationSettings: next => updateAppearanceSettings({ notificationSettings: next }),
    notificationSettings: appearanceSettings.notificationSettings,
    overlayPalette,
  });

  const activeTaskDates = useMemo(() => computeActiveTaskDates(allTasks, schedules, weekInfo.year, fallbackAnchor), [allTasks, schedules, weekInfo.year, fallbackAnchor]);
  const handleToggleExpandDay = useCallback((dayId: string) => setExpandedDay(prev => (prev === dayId ? null : dayId)), []);

  const { handleImportBackup } = exporter;

  useAppKeyboardShortcuts({
    activeTab, handleTabChange, handleQuickUndo: history.handleQuickUndo, handleQuickRedo: history.handleQuickRedo,
    setIsOpenHistory: history.setIsOpenHistory, setShowCommandPalette, setShowPdfModal: exporter.setShowPdfModal,
    handleManualSave: exporter.handleManualSave, handleImportBackup, allTasks, selectedTaskIds: clipboard.selectedTaskIds,
    activeCell: clipboard.activeCell, taskClipboard: clipboard.taskClipboard, setTaskClipboard: clipboard.setTaskClipboard,
    handlePasteTasks: clipboard.handlePasteTasks, handleDeleteSelectedTasks: batch.handleDeleteSelectedTasksSynced,
    handleDeleteTaskWithHistory: ops.handleDeleteTaskWithHistory, toggleCompactHeader, toggleLmsMode, handleToggleTheme,
    handleSaveAs: exporter.handleSaveAs, setShowShortcutsModal, handleCurrentWeek,
    onToggleActiveFormat: formula.handleToggleActiveTaskFormat, addToast,
  });

  useElectronMenuBridge({
    activeTab,
    handleTabChange, setShowPdfModal: exporter.setShowPdfModal, handleExportXlsx: exporter.handleExportXlsx,
    handleExportIcs: exporter.handleExportIcs, handleManualSave: exporter.handleManualSave, handleExportBackup: exporter.handleSaveAs,
    handleImportBackup, handleDeleteSelectedTasksSynced: batch.handleDeleteSelectedTasksSynced,
    handleClearSelection: clipboard.handleClearSelection, handleResetWeekCheckboxesSynced: ops.handleResetWeekCheckboxesSynced,
    toggleLmsMode, toggleCompactHeader, handleToggleTheme, resetAppearanceSettings: appearance.resetSettings,
    setShowShortcutsModal, setSelectedTaskIds: clipboard.setSelectedTaskIds, addToast,
  });

  const completeTaskById = useCallback((taskId: string) => {
    const target = todayNotificationTasks.find(t => t.id === taskId) || weekTasks.find(t => t.id === taskId);
    if (target) ops.handleSaveTaskWithHistory({ ...target, isCompleted: true });
  }, [todayNotificationTasks, weekTasks, ops]);

  const hasExpandedRow1 = Boolean(expandedDay && ['urgent', 'mon', 'tue', 'wed'].includes(expandedDay));
  const hasExpandedRow2 = Boolean(expandedDay && ['thu', 'fri', 'sat', 'sun'].includes(expandedDay));

  if (history.loading !== 'ready') return history.loading === 'loading' ? <ViewLoadingFallback /> :
    <div role="alert">Không đọc được kế hoạch. <button onClick={history.reload}>Thử lại</button></div>;

  return (
    <>
      <div className={`app-root app-root-layout theme-${theme}`}>
        {appearance.saveError && <div role="alert" className="save-error">
          {appearance.saveError} <button onClick={() => appearance.hydrated ? void appearance.flushSettings() : window.location.reload()}>Thử lại</button>
        </div>}
        <ApplicationMenuBar saveStatus={writes.status === 'saved' && scheduleDraft.value ? 'draft' : writes.status} onRetrySave={writes.flush}
          activeTab={activeTab} onSelectTab={handleTabChange} onToggleTheme={handleToggleTheme}
          isLmsMode={isInspectPicking} onToggleLmsMode={toggleLmsMode} onInspectElement={openLmsMode}
          onOpenShortcutsModal={() => setShowShortcutsModal(true)}
          onShowAbout={() => addToast('DailyPlan V2 - Lịch tuần & Mục tiêu năm (Phiên bản 2.0)', 'info')}
          onOpenPdfModal={() => exporter.setShowPdfModal(true)} onExportCsv={exporter.handleExportCsv}
          onExportXlsx={exporter.handleExportXlsx} onExportIcs={exporter.handleExportIcs}
          onExportBackup={exporter.handleSaveAs} onImportBackup={handleImportBackup} onResetAppearance={appearance.resetSettings}
          onResetExpandedDay={() => setExpandedDay(null)} selectedCount={clipboard.selectedTaskIds.size}
          onDeleteSelected={batch.handleDeleteSelectedTasksSynced} onResetCheckboxes={ops.handleResetWeekCheckboxesSynced}
          onOpenHistory={() => history.setIsOpenHistory(true)} onUndo={history.handleQuickUndo} onRedo={history.handleQuickRedo}
          canUndo={history.actionHistory.length > 0} canRedo={history.redoHistory.length > 0}
          onOpenCommandPalette={() => setShowCommandPalette(true)}
        />
        <HeaderBar
          activeTab={activeTab} onTabChange={handleTabChange} weekInfo={weekInfo} onPrevWeek={handlePrevWeek}
          onNextWeek={handleNextWeek} onCurrentWeek={handleCurrentWeek} weekStats={weekStats} theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenPdfModal={() => exporter.setShowPdfModal(true)} onToggleLmsMode={toggleLmsMode}
          isLmsMode={isInspectPicking} isDrawerOpen={isLmsMode} onInspectElement={openLmsMode}
          onOpenWeekAnchor={() => openWeekAnchor()}
          notificationCount={notif.reminders.length} isDndActive={notif.dndActive} todayTasks={todayNotificationTasks}
          notificationHistory={notif.notificationHistory} notificationSettings={appearanceSettings.notificationSettings}
          onSetDndDuration={notif.setDndForDuration} onCompleteTaskFromBell={completeTaskById}
          onSnoozeFromBell={notif.snoozeReminder} onTestNotification={notif.triggerTestNotification}
          onOpenNotificationCenter={() => setShowNotificationCenter(true)}
        />
        {activeTab === 'weekly' && <ExcelFormattingStrip columnOrder={appearanceSettings.columnOrder}
          fontSize={appearanceSettings.taskFontSize} onChangeFontSize={size => updateAppearanceSettings({ taskFontSize: size })}
          borderStyle={appearanceSettings.taskBorderStyle} borderThickness={appearanceSettings.taskBorderWidth}
          onSelectBorder={appearance.setTaskBorder} activeCell={clipboard.activeCell} activeCellText={clipboard.activeCellText}
          onChangeActiveCellText={formula.handleUpdateActiveCellTitle} isCompact={isCompactHeader} isLmsMode={isInspectPicking}
          onInspectElement={openLmsMode} categories={categories} onUpdateActiveTaskMeta={formula.handleUpdateActiveTaskMeta}
          onToggleFormat={formula.handleToggleActiveTaskFormat} onSortActiveDay={formula.handleSortActiveDay}
        />}

        {activeTab !== 'analytics' && (
          <AppMainTabs scheduleDraft={scheduleDraft} yearView={yearView.current}
            activeTab={activeTab} weekInfo={weekInfo} weekStats={weekStats} weekTasks={weekTasks} allTasks={allTasks}
            schedules={schedules} categories={categories} areas={areas} selectedDateStr={selectedDateStr}
            activeTaskDates={activeTaskDates} expandedDay={expandedDay} hasExpandedRow1={hasExpandedRow1}
            hasExpandedRow2={hasExpandedRow2} selectedTaskIds={clipboard.selectedTaskIds}
            activeCellDayType={clipboard.activeCell?.dayType} isInspectPicking={isInspectPicking}
            columnOrder={appearanceSettings.columnOrder} customWeek1StartDate={appearanceSettings.customWeek1StartDate}

            showScheduleRoomInfo={appearanceSettings.showScheduleRoomInfo} ganttBarHeight={appearanceSettings.ganttBarHeight}
            showGanttGridLines={appearanceSettings.showGanttGridLines} showGanttTimeLabels={appearanceSettings.showGanttTimeLabels}
            getDayInfo={getDayInfo} onSetActiveTab={setActiveTab} onSelectDate={handleSelectDate}
            onSaveTask={ops.handleSaveTaskWithHistory} onSaveRows={clipboard.saveRows}
            onDeleteTask={ops.handleDeleteTaskWithHistory} onMoveTask={ops.handleMoveTaskWithHistory}
            onToggleRecurring={batch.handleToggleRecurring} onResetWeekCheckboxes={ops.handleResetWeekCheckboxesSynced}
            onClearWeekTasks={ops.handleClearWeekTasksSynced} onToggleExpandDay={handleToggleExpandDay}
            onToggleSelectTask={clipboard.handleToggleSelectTask} onBatchSelectTasks={clipboard.setSelectedTaskIds}
            onClearSelection={clipboard.handleClearSelection} onCellFocus={formula.handleCellFocus}
            onResizeCol={appearance.setColWidth} onInspectElement={openLmsMode} onReorderColumns={handleReorderColumns}
            onOpenScheduleOverride={handleOpenScheduleOverride} onSaveSchedule={ops.handleSaveScheduleWithHistory}
            onDeleteSchedule={ops.handleDeleteScheduleWithHistory}
            onOpenWeekAnchor={openWeekAnchor}
            onShowSemester={schedule => {
              if (!schedule) {
                if (appearanceSettings.weekScheduleId === undefined) {
                  updateAppearanceSettings({ weekScheduleId: selectedSchedule?.id ?? '' });
                }
                return;
              }
              updateAppearanceSettings({ weekScheduleId: schedule.id, weekDisplayMode: 'both' });
              const first = firstTeachingWeek(schedule);
              const anchor = schedule.startDate || fallbackAnchor;
              handleSelectDate(first === 1 && anchor ? anchor : teachingWeekDates(first, anchor || weekInfo.year).start);
            }}
            onSaveArea={ops.handleSaveAreaWithHistory} onDeleteArea={ops.handleDeleteAreaWithHistory}
            onSaveCategory={ops.handleSaveCategoryWithHistory} onDeleteCategory={ops.handleDeleteCategoryWithHistory}
            onShowToast={addToast}
          />
        )}

        {activeTab === 'analytics' && (
          <AppErrorBoundary onResetTab={() => setActiveTab('weekly')}>
            <Suspense fallback={<ViewLoadingFallback />}>
              <BentoAnalyticsDashboard
                weekInfo={weekInfo} tasks={weekTasks} allTasks={allTasks} categories={categories} areas={areas} schedules={schedules}
                customWeek1StartDate={fallbackAnchor} reportSelection={reportSelection} onChangeReportSelection={setReportSelection}
                isInlineView={true} isLmsMode={isInspectPicking} onInspectElement={openLmsMode}
                onNavigateToDay={(day, date, ids) => {
                  handleSelectDate(date);
                  setActiveTab('weekly');
                  setExpandedDay(day);
                  setReportTargets(ids ?? []);
                }}
                onNavigateToSchedule={() => setActiveTab('schedule')}
                onNavigateToFloating={(date, id) => {
                  handleSelectDate(date);
                  setActiveTab('gantt');
                  setReportTargets([id]);
                }}
                onReportMove={ops.handleReportMove}
                onOpenWeek={(start, end) => {
                  if (selectedDateStr < start || selectedDateStr > end) handleSelectDate(start);
                  setActiveTab('weekly');
                }}
              />
            </Suspense>
          </AppErrorBoundary>
        )}

        {exporter.chooseRange && <ExportRangeDialog year={weekInfo.year} choose={exporter.chooseRange} />}

        <AppModalsHost
          selectedTaskIdsSize={clipboard.selectedTaskIds.size} areas={areas} categories={categories} weekTasks={weekTasks}
          schedules={schedules} theme={theme} activeTab={activeTab} isLmsMode={isLmsMode} isInspectPicking={isInspectPicking}
          appearanceSettings={appearanceSettings} historyCount={appearance.historyCount} inspectPopover={inspectPopover}
          activeInspectTarget={activeInspectTarget} showShortcutsModal={showShortcutsModal} showCommandPalette={showCommandPalette}
          showOverrideModal={showOverrideModal} overrideModalTask={overrideModalTask} showNotificationCenter={showNotificationCenter}
          isOpenHistory={history.isOpenHistory} actionHistory={history.actionHistory} reminders={notif.reminders}
          notificationHistory={notif.notificationHistory} overlayPalette={overlayPalette} toasts={toasts}
          onCloseLmsMode={closeLmsMode} onOpenLmsMode={openLmsMode} onUndoAppearance={appearance.undoSettings}
          onUpdateAppearance={updateAppearanceSettings} onResetAppearance={appearance.resetSettings}
          onPreviewOriginal={appearance.previewOriginal} onUpdateElementStyle={appearance.updateElementStyle}
          onResetElementStyle={appearance.resetElementStyle} onSaveProfile={appearance.saveProfile}
          onApplyProfile={appearance.applyProfile} onDeleteProfile={appearance.deleteProfile}
          onUpdateProfile={appearance.updateProfile} onRenameProfile={appearance.renameProfile}
          onToggleInspectPicking={appearance.toggleInspectPicking} onSetActiveInspectTarget={setActiveInspectTarget}
          onSetInspectPopover={setInspectPopover} onTabChange={handleTabChange} onApplyHarmonicColors={handleApplyHarmonicColors}
          onOpenPdfModal={() => exporter.setShowPdfModal(true)} onExportCsv={exporter.handleExportCsv}
          onExportXlsx={exporter.handleExportXlsx} onExportIcs={exporter.handleExportIcs} onExportBackup={exporter.handleSaveAs}
          onImportBackup={handleImportBackup} onToggleTheme={handleToggleTheme}
          onJumpCurrentWeek={() => { handleCurrentWeek(); setActiveTab('weekly'); }}
          onSelectCommandTask={task => {
            setExpandedDay(null);
            handleTabChange('weekly', task.id);
            if (task.dateStr) handleSelectDate(task.dateStr);
          }}
          onOpenShortcuts={() => setShowShortcutsModal(true)} onCloseShortcuts={() => setShowShortcutsModal(false)}
          onCloseCommandPalette={() => setShowCommandPalette(false)} onCloseOverrideModal={() => setShowOverrideModal(false)}
          onSaveOverride={async (scheduleId, override) => {
            if (!overrideModalTask?.scheduleSubjectId) return false;
            if (!await ops.handleSaveOverrideWithHistory(scheduleId, overrideModalTask, override)) return false;
            const message = override?.status === 'makeup' ? 'Đã lưu buổi học bù' :
              override ? 'Đã cập nhật buổi học tuần này' :
              overrideModalTask.isMakeUpClass ? 'Đã bỏ buổi học bù' : 'Đã khôi phục lịch học gốc';
            addToast(message, 'success');
            return true;
          }}
          onCloseHistory={() => history.setIsOpenHistory(false)} onUndoAction={history.handleUndoAction}
          onClearHistory={history.handleClearHistory} onDeleteSelected={batch.handleDeleteSelectedTasksSynced}
          onClearSelection={clipboard.handleClearSelection} onToggleCompleteSelected={batch.handleToggleCompleteSelectedTasks}
          onBatchMoveToDay={batch.handleBatchMoveSelectedTasks} onBatchAssignCategory={batch.handleBatchAssignCategory}
          onBatchApplyColor={batch.handleBatchApplyColor} onBatchToggleRecurring={batch.handleBatchToggleRecurring}
          onDismissReminder={notif.dismissReminder} onPostponeCurfew={notif.handlePostponeCurfewTasks}
          onSnoozeReminder={notif.snoozeReminder} onCompleteTaskById={completeTaskById}
          onOpenWeekAnchor={() => openWeekAnchor()}
          onTestNotification={notif.triggerTestNotification} onOpenNotificationCenter={() => setShowNotificationCenter(true)}
          onCloseNotificationCenter={() => setShowNotificationCenter(false)} onClearNotificationHistory={notif.clearNotificationHistory}
          onShowToast={(msg, type = 'info') => addToast(msg, type)} onRemoveToast={removeToast}
        />
      </div>

      {anchorId !== undefined && <Suspense fallback={null}>
        <WeekAnchorModal schedules={schedules} selected={schedules.find(s => s.id === anchorId)} settings={appearanceSettings}
          week={weekInfo} onUpdate={updateAppearanceSettings} onSave={ops.handleSaveScheduleWithHistory}
          onJump={handleSelectDate} onClose={() => setAnchorId(undefined)} />
      </Suspense>}
      {exporter.showPdfModal && <Suspense fallback={<ViewLoadingFallback />}>
        <PrintSession onClose={() => exporter.setShowPdfModal(false)} addToast={addToast}
          weekInfo={weekInfo} weekStats={weekStats} weekTasks={weekTasks} allTasks={allTasks}
          categories={categories} areas={areas} schedules={schedules} goalYear={yearView.current.year}
          reportSelection={reportSelection} customWeek1StartDate={fallbackAnchor} />
      </Suspense>}
    </>
  );
};

export default App;
