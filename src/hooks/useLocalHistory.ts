const HISTORY_KEY = 'math-wid-history';
const MAX_HISTORY = 8;

export interface HistoryEntry {
  wid: string;
  gradeLabel: string;
  chapterName: string;
  ts: number;
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryEntry[];
  } catch {
    return [];
  }
}

export function saveToHistory(entry: HistoryEntry): void {
  const prev = loadHistory();
  const deduped = prev.filter(e => e.wid !== entry.wid);
  localStorage.setItem(HISTORY_KEY, JSON.stringify([entry, ...deduped].slice(0, MAX_HISTORY)));
}
