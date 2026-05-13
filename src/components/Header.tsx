import { useState, useEffect } from 'react';

const STORAGE_KEY = 'math-recent-wids';
const MAX_RECENT = 5;

function loadRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveRecent(wids: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(wids.slice(0, MAX_RECENT)));
}

interface Props {
  gradeColor: string;
  onWidNavigate: (wid: string) => boolean;
  currentWid?: string;
}

export default function Header({ gradeColor, onWidNavigate, currentWid }: Props) {
  const [wid, setWid] = useState('');
  const [error, setError] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [showRecent, setShowRecent] = useState(false);

  useEffect(() => {
    setRecent(loadRecent());
  }, []);

  useEffect(() => {
    if (!currentWid) return;
    setRecent(prev => {
      const next = [currentWid, ...prev.filter(w => w !== currentWid)].slice(0, MAX_RECENT);
      saveRecent(next);
      return next;
    });
  }, [currentWid]);

  const handleGo = () => {
    const ok = onWidNavigate(wid.trim().toUpperCase());
    setError(!ok);
    if (ok) setWid('');
  };

  const handleRecentClick = (w: string) => {
    onWidNavigate(w);
    setShowRecent(false);
  };

  const removeRecent = (w: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecent(prev => {
      const next = prev.filter(x => x !== w);
      saveRecent(next);
      return next;
    });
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
          {/* 최근 기록 버튼 */}
          {recent.length > 0 && (
            <div className="relative">
              <button
                onClick={() => setShowRecent(v => !v)}
                className="bg-white/15 border-2 border-white/30 rounded-lg px-3 py-2 text-sm font-bold hover:bg-white/25 transition-colors flex items-center gap-1.5"
                title="최근 기록"
              >
                <span>🕐</span>
                <span className="hidden sm:inline">최근</span>
                <span className="text-xs opacity-75">({recent.length})</span>
              </button>

              {showRecent && (
                <>
                  {/* 바깥 클릭 닫기 */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowRecent(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 z-20 bg-white rounded-xl shadow-xl border border-slate-100 py-2 min-w-[200px]">
                    <div className="px-3 py-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                      최근 문제 기록
                    </div>
                    {recent.map(w => (
                      <button
                        key={w}
                        onClick={() => handleRecentClick(w)}
                        className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-50 transition-colors group"
                      >
                        <span className="font-mono text-sm font-bold text-slate-700">{w}</span>
                        <span
                          onClick={e => removeRecent(w, e)}
                          className="text-slate-300 hover:text-red-400 text-xs ml-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer px-1"
                          role="button"
                        >
                          ✕
                        </span>
                      </button>
                    ))}
                  </div>
                </>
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
