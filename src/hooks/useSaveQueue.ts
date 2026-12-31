import { useCallback, useRef, useState } from 'react';

type SaveJob = () => Promise<void>;

// Preserve the order of edits, including those queued while a failed write is being retried.
export function useSaveQueue() {
  const pending = useRef<SaveJob[]>([]);
  const running = useRef<Promise<boolean> | null>(null);
  const failed = useRef(false);
  const [status, setStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  const flush = useCallback((): Promise<boolean> => {
    if (running.current) return running.current;
    if (!pending.current.length) return Promise.resolve(true);
    setStatus('saving');
    failed.current = false;
    running.current = Promise.resolve().then(async () => {
      try {
        while (pending.current.length) {
          await pending.current[0]();
          pending.current.shift();
        }
        setStatus('saved');
        return true;
      } catch (error) {
        console.error('Không thể lưu kế hoạch', error);
        failed.current = true;
        setStatus('error');
        return false;
      } finally {
        running.current = null;
      }
    });
    return running.current;
  }, []);

  const enqueue = useCallback((job: SaveJob) => {
    pending.current.push(job);
    return failed.current ? Promise.resolve(false) : flush();
  }, [flush]);

  return { enqueue, flush, status };
}
