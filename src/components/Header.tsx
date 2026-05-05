import { useState, useRef, useEffect } from 'react';
import { loadHistory, HistoryEntry } from '../hooks/useLocalHistory';

interface Props {
  gradeColor: string;
  onWidNavigate: (wid: string) => boolean;
}

export default function Header({ gradeColor, onWidNavigate }: Props) {
  const [wid, setWid] = useState('');
  const [error, setError] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const histRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showHistory) return;
    const handle = (e: MouseEvent) => {
      if (histRef.current && !histRef.current.contains(e.target as Node)) {
        setShowHistory(false);
      }
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [showHistory]);

  const handleGo = () => {
    const ok = onWidNavigate(wid.trim().toUpperCase());
    setError(!ok);
  };

  const handleShowHistory = () => {
    setHistory(loadHistory());
    setShowHistory(v => !v);
  };

  const handleHistoryClick = (entry: HistoryEntry) => {
    const ok = onWidNavigate(entry.wid);
    setShowHistory(false);
    if (ok) { setWid(''); setError(false); }
  };

  const fmtTime = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return '방금';
    if (diffMin < 60) return `${diffMin}분 전`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `${diffH}시간 전`;
    return `${Math.floor(diffH / 24)}일 전`;
  };

  return (
    <header
      className="text-white shadow-lg transition-colors duration-300"
      style={{ background: gradeColor }}
    >
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="text-3xl">✏️</span>
          <div>
            <h1 className="text-xl font-black tracking-tight">수학 문제 생성기</h1>
            <p className="text-xs opacity-75 mt-0.5">학년과 챕터를 선택하고 문제를 만들어 보세요</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* 최근 이용 드롭다운 */}
          <div className="relative" ref={histRef}>
            <button
              onClick={handleShowHistory}
              className="bg-white/15 border-2 border-white/30 rounded-lg px-3 py-2 text-sm font-bold text-white hover:bg-white/25 transition-all flex items-center gap-1.5"
            >
              <span>🕐</span>
              <span>최근 이용</span>
            </button>

            {showHistory && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">최근 이용한 문제지</span>
                  <span className="text-xs text-slate-400">{history.length}개</span>
                </div>
                {history.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-slate-400">
                    최근 이용 기록이 없어요
                  </div>
                ) : (
                  history.map((entry, i) => (
                    <button
                      key={i}
                      onClick={() => handleHistoryClick(entry)}
                      className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-xs font-bold text-slate-600">{entry.gradeLabel}</span>
                          <span className="text-xs text-slate-300">·</span>
                          <span className="text-xs text-slate-500 truncate">{entry.chapterName}</span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">{entry.wid}</span>
                      </div>
                      <span className="text-[11px] text-slate-300 flex-shrink-0">{fmtTime(entry.ts)}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* WID 직접 입력 */}
          <input
            className="bg-white/15 border-2 border-white/30 rounded-lg px-3 py-2 text-sm font-mono tracking-widest uppercase placeholder-white/50 text-white w-40 focus:outline-none focus:border-white/80 transition-colors"
            placeholder="E2-03-X7K2M"
            maxLength={11}
            value={wid}
            onChange={e => { setWid(e.target.value); setError(false); }}
            onKeyDown={e => e.key === 'Enter' && handleGo()}
          />
          <button
            onClick={handleGo}
            className="bg-white font-bold text-sm px-4 py-2 rounded-lg transition-all hover:opacity-90 hover:-translate-y-0.5"
            style={{ color: gradeColor }}
          >
            이동
          </button>
          {error && (
            <span className="text-xs bg-black/20 px-3 py-1.5 rounded-full text-yellow-200">
              올바른 번호가 아니에요
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
