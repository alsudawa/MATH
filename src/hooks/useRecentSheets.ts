import { useState, useCallback } from 'react';

const STORAGE_KEY = 'math_recent';
const MAX = 6;

export interface RecentEntry {
  wid: string;
  gradeLabel: string;
  chapName: string;
  ts: number;
}

export function useRecentSheets() {
  const [entries, setEntries] = useState<RecentEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'); }
    catch { return []; }
  });

  const save = useCallback((entry: RecentEntry) => {
    setEntries(prev => {
      const next = [entry, ...prev.filter(e => e.wid !== entry.wid)].slice(0, MAX);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* noop */ }
      return next;
    });
  }, []);

  const remove = useCallback((wid: string) => {
    setEntries(prev => {
      const next = prev.filter(e => e.wid !== wid);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* noop */ }
      return next;
    });
  }, []);

  return { entries, save, remove };
}
