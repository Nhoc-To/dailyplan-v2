import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActionHistoryEntry } from '../types/domain';
import { TaskService } from '../services/taskService';
import { readPlan } from '../services/planSchema';
import { applyChange, emptyRows, hasChanges, makeChange, rebaseIntent, replay, type Change, type Commit,
  type Entry, type Intent, type Rows } from '../services/planChanges';
import { WEB_PLAN_KEY } from '../services/backupService';
import { useSaveQueue } from './useSaveQueue';

const storageKey = 'dailyplan_action_history';
type Stacks = { undo: Entry[]; redo: Entry[] };

async function snapshotId(rows: Rows) {
  if (!crypto.subtle) return crypto.randomUUID();
  const bytes = new TextEncoder().encode(JSON.stringify([rows.areas, rows.categories, rows.tasks, rows.schedules]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).join('.');
}

function loadHistory(snapshot: string): Stacks {
  const empty = { undo: [], redo: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (saved?.version !== 2 || saved.snapshot !== snapshot) return empty;
    if (!Array.isArray(saved?.undo) || !Array.isArray(saved.redo)) return empty;
    if (![...saved.undo, ...saved.redo].every(e => e.change?.before && e.change.after && typeof e.title === 'string')) return empty;
    return { undo: saved.undo, redo: saved.redo };
  } catch {
    return empty;
  }
}

export function useActionHistory(addToast: (text: string, type: 'success' | 'error' | 'info') => void) {
  const [isOpenHistory, setIsOpenHistory] = useState(false);
  const [stacks, setStacks] = useState<Stacks>({ undo: [], redo: [] });
  const history = useRef(stacks);
  const [rows, setRows] = useState<Rows>(emptyRows);
  const current = useRef<Rows | null>(null);
  const [loading, setLoading] = useState<'loading' | 'ready' | 'error'>('loading');
  const writes = useSaveQueue();

  const snapshot = useRef('');
  const reload = useCallback(async () => {
    try {
      const { tasks, areas, categories, schedules } = await TaskService.exportFullBackup();
      current.current = { tasks, areas, categories, schedules };
      snapshot.current = await snapshotId(current.current);
      history.current = loadHistory(snapshot.current);
      setStacks(history.current);
      setRows(current.current);
      setLoading('ready');
    } catch {
      setLoading('error');
      addToast('Không đọc được kế hoạch. Chưa thể ghi thay đổi.', 'error');
    }
  }, [addToast]);
  useEffect(() => { void reload(); }, [reload]);

  const publish = useCallback((next: Stacks) => {
    history.current = next;
    setStacks(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...next, version: 2, snapshot: snapshot.current }));
    } catch {
      try { localStorage.removeItem(storageKey); } catch { /* May be unavailable. */ }
      addToast('Đã lưu kế hoạch. Lịch sử chỉ còn trong phiên này vì bộ nhớ trình duyệt đầy.', 'error');
    }
  }, [addToast]);

  // Only I/O failures block following writes and wait for Retry. Invalid or stale intents are discarded.
  const transact = useCallback(async (
    prepare: (rows: Rows, stacks: Stacks) => { change: Change; stacks: Stacks } | null
  ) => {
    let saved = false;
    await writes.enqueue(async () => {
      const base = current.current;
      if (!base) {
        addToast('Hãy chờ tải xong dữ liệu trước khi chỉnh sửa.', 'error');
        return;
      }
      let result;
      let next;
      try {
        result = prepare(base, history.current);
        if (!result) return;
        next = readPlan(applyChange(base, result.change), undefined, false);
      } catch (error) {
        addToast(error instanceof Error ? error.message : 'Thay đổi không hợp lệ.', 'error');
        return;
      }
      if (hasChanges(result.change)) {
        const signature = await snapshotId(next);
        if (window.api) await window.api.commitChange(result.change);
        else localStorage.setItem(WEB_PLAN_KEY, JSON.stringify(next));
        snapshot.current = signature;
        current.current = next;
        setRows(next);
      }
      publish(result.stacks);
      saved = true;
    });
    return saved;
  }, [writes.enqueue, publish, addToast]);

  const commit: Commit = useCallback((intent: Intent) => transact((base, stacks) => {
    const change = makeChange(base, rebaseIntent(intent, rows, base));
    if (!hasChanges(change)) return null;
    const now = new Date();
    const entry: Entry = {
      id: crypto.randomUUID(), timestamp: now.getTime(), formattedTime: now.toLocaleTimeString('vi-VN'),
      actionType: intent.actionType, targetType: intent.targetType ?? 'task', title: intent.title,
      description: intent.description ?? '', change,
    };
    return { change, stacks: { undo: [entry, ...stacks.undo.slice(0, 59)], redo: [] } };
  }), [transact, rows]);

  const travel = useCallback(async (undo: boolean, count: number, selectedId?: string) => {
    const ok = await transact((base, stacks) => {
      const from = undo ? stacks.undo : stacks.redo;
      const depth = selectedId ? from.findIndex(e => e.id === selectedId) + 1 : count;
      const chosen = from.slice(0, depth);
      if (selectedId && depth > 1 && !window.confirm('Hoàn tác ' + depth + ' bước, bao gồm tất cả thao tác mới hơn?')) return null;
      if (!chosen.length) return null;
      const change = replay(base, chosen, undo);
      const remaining = from.filter(e => !chosen.includes(e));
      const other = [...chosen.reverse(), ...(undo ? stacks.redo : stacks.undo)];
      return { change, stacks: undo ? { undo: remaining, redo: other } : { undo: other, redo: remaining } };
    });
    if (ok) addToast(undo ? 'Đã hoàn tác' : 'Đã làm lại', 'info');
  }, [transact, addToast]);

  return {
    rows, commit, loading, reload, writes,
    isOpenHistory, setIsOpenHistory, actionHistory: stacks.undo, redoHistory: stacks.redo,
    handleClearHistory: () => publish({ undo: [], redo: [] }),
    handleUndoAction: (entry: ActionHistoryEntry) => travel(true, 1, entry.id),
    handleUndoSteps: (count: number) => travel(true, count),
    handleRedoSteps: (count: number) => travel(false, count),
    handleQuickUndo: () => travel(true, 1),
    handleQuickRedo: () => travel(false, 1),
  };
}
