import React, { useEffect, useRef, useState } from 'react';
import { GridTask } from '../../types/domain';

interface UseGanttResizeAndMarqueeParams {
  slotHeight: number;
  selectedTaskIds?: Set<string>;
  onBatchSelectTasks?: (taskIds: Set<string>) => void;
  onClearSelection?: () => void;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
}

export function useGanttResizeAndMarquee({
  slotHeight, selectedTaskIds,
  onBatchSelectTasks,
  onClearSelection,
  onSaveTask,
}: UseGanttResizeAndMarqueeParams) {
  const isDraggingMarqueeRef = useRef(false);
  const marqueeMovedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const marqueeStartPosRef = useRef({ x: 0, y: 0 });
  const initialSelectedIdsRef = useRef<Set<string>>(new Set());

  const [resizingState, setResizingState] = useState<{
    taskId: string;
    startMins: number;
    currentEndMins: number;
  } | null>(null);

  const [marqueeState, setMarqueeState] = useState<{
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
    active: boolean;
  } | null>(null);

  const handleTimelineMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (
      target.closest('.gantt-event-box') ||
      target.closest('.gantt-none-chip') ||
      target.closest('.gantt-resize-handle') ||
      target.closest('button') ||
      target.closest('input') ||
      target.closest('select')
    ) {
      return;
    }

    const startX = e.clientX;
    cancelResize.current?.();
    const startY = e.clientY;
    marqueeStartPosRef.current = { x: startX, y: startY };
    initialSelectedIdsRef.current = new Set(selectedTaskIds || []);
    isDraggingMarqueeRef.current = true;
    marqueeMovedRef.current = false;
    suppressClickRef.current = false;

    setMarqueeState({ startX, startY, currentX: startX, currentY: startY, active: false });
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingMarqueeRef.current) return;
      const { x: startX, y: startY } = marqueeStartPosRef.current;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 5) {
        marqueeMovedRef.current = true;
        suppressClickRef.current = true;
        window.getSelection()?.removeAllRanges();
        document.body.style.userSelect = 'none';

        const minX = Math.min(startX, e.clientX);
        const maxX = Math.max(startX, e.clientX);
        const minY = Math.min(startY, e.clientY);
        const maxY = Math.max(startY, e.clientY);

        setMarqueeState({ startX, startY, currentX: e.clientX, currentY: e.clientY, active: true });

        const targetElements = document.querySelectorAll<HTMLElement>('.gantt-days-columns-grid [data-task-id]');
        const hitIds = new Set<string>(e.shiftKey || e.ctrlKey ? initialSelectedIdsRef.current : []);
        targetElements.forEach(el => {
          const rect = el.getBoundingClientRect();
          const overlaps = !(rect.right < minX || rect.left > maxX || rect.bottom < minY || rect.top > maxY);
          const tid = el.getAttribute('data-task-id');
          if (tid && overlaps) hitIds.add(tid);
        });
        onBatchSelectTasks?.(hitIds);
      }
    };

    const onMouseUp = () => {
      if (!isDraggingMarqueeRef.current) return;
      isDraggingMarqueeRef.current = false;
      setMarqueeState(null);
      document.body.style.userSelect = '';

      if (!marqueeMovedRef.current) {
        onClearSelection?.();
      } else {
        setTimeout(() => { suppressClickRef.current = false; }, 150);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [onBatchSelectTasks, onClearSelection]);

  const cancelResize = useRef<() => void>(undefined);
  useEffect(() => () => cancelResize.current?.(), []);

  const handleStartResize = (
    e: React.MouseEvent,
    task: GridTask,
    startMins: number,
    initialEndMins: number
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const startY = e.clientY;
    let lastEndMins = initialEndMins;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaSlots = Math.round((moveEvent.clientY - startY) / slotHeight);
      const newEndMins = Math.max(startMins + 15, Math.min(24 * 60, initialEndMins + deltaSlots * 15));
      lastEndMins = newEndMins;
      setResizingState({ taskId: task.id, startMins, currentEndMins: newEndMins });
    };

    const cleanup = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('blur', cancel);
      cancelResize.current = undefined;
    };
    const cancel = () => {
      cleanup();
      setResizingState(null);
    };
    const onMouseUp = () => {
      cancel();
      const newEndTime = `${String(Math.floor(lastEndMins / 60)).padStart(2, '0')}:${String(lastEndMins % 60).padStart(2, '0')}`;
      if (newEndTime !== task.endTime) onSaveTask({ ...task, endTime: newEndTime });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('blur', cancel);
    cancelResize.current = cleanup;
  };

  return {
    resizingState,
    marqueeState,
    suppressClickRef,
    handleTimelineMouseDown,
    handleStartResize,
  };
}
