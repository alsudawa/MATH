import { useState, useRef, useEffect } from 'react';

export interface RecentEntry {
  wid: string;
  label: string;
}

interface Props {
  gradeColor: string;
  onWidNavigate: (wid: string) => boolean;
  recentWids: RecentEntry[];
}

export default function Header({ gradeColor, onWidNavigate, recentWids }: Props) {
  const [wid, setWid] = useState('');
  const [error, setError] = useState(false);
  const [showRecent, setShowRecent] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowRecent(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleGo = () => {
    const ok = onWidNavigate(wid.trim().toUpperCase());
    setError(!ok);
  };

  const handleRecent = (entry: RecentEntry) => {
    const ok = onWidNavigate(entry.wid);
    setError(!ok);
    setShowRecent(false);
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
          {/* 최근 기록 드롭다운 */}
          {recentWids.length > 0 && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowRecent(v => !v)}
                className="bg-white/15 border-2 border-white/30 rounded-lg px-3 py-2 text-sm font-bold hover:bg-white/25 transition-colors flex items-center gap-1.5"
              >
                <span>🕐</span>
                <span>최근 기록</span>
                <span className="text-white/60 text-xs">{showRecent ? '▲' : '▼'}</span>
              </button>

              {showRecent && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50 min-w-[220px]">
                  <div className="px-3 py-1.5 text-xs font-bold text-slate-400 border-b border-slate-100">
                    최근 생성한 문제지
                  </div>
                  {recentWids.map((entry, i) => (
                    <button
                      key={i}
                      onClick={() => handleRecent(entry)}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors flex flex-col gap-0.5"
                    >
                      <span className="text-xs font-bold text-slate-500">{entry.label}</span>
                      <span className="font-mono text-[11px] text-slate-400 tracking-widest">{entry.wid}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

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
