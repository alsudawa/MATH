import { useState, useEffect, useRef } from 'react';

const PRESETS = [3, 5, 10, 15];

export default function TimerWidget({ color }: { color: string }) {
  const [minutes, setMinutes] = useState(5);
  const [remaining, setRemaining] = useState(5 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearTimer();
          setIsRunning(false);
          setFinished(true);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return clearTimer;
  }, [isRunning]);

  useEffect(() => clearTimer, []);

  const selectPreset = (m: number) => {
    clearTimer();
    setIsRunning(false);
    setFinished(false);
    setMinutes(m);
    setRemaining(m * 60);
  };

  const toggle = () => {
    if (finished) {
      setFinished(false);
      setRemaining(minutes * 60);
      setIsRunning(true);
    } else {
      setIsRunning(v => !v);
    }
  };

  const reset = () => {
    clearTimer();
    setIsRunning(false);
    setFinished(false);
    setRemaining(minutes * 60);
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const progress = remaining / (minutes * 60);
  const urgent = remaining <= 30 && isRunning && !finished;

  return (
    <div
      className={`flex items-center gap-3 flex-wrap bg-white rounded-2xl border-2 px-4 py-3 shadow-sm transition-all duration-300 ${
        finished ? 'border-red-300 bg-red-50' : urgent ? 'border-orange-300' : 'border-slate-200'
      }`}
    >
      {/* 프리셋 버튼 */}
      <div className="flex gap-1.5">
        {PRESETS.map(m => (
          <button
            key={m}
            onClick={() => selectPreset(m)}
            className="px-2.5 py-1 rounded-lg text-xs font-bold border-2 transition-all"
            style={
              m === minutes
                ? { background: color, borderColor: color, color: '#fff' }
                : { background: '#f8fafc', borderColor: '#e2e8f0', color: '#64748b' }
            }
          >
            {m}분
          </button>
        ))}
      </div>

      {/* 카운트다운 */}
      <span
        className="font-mono text-xl font-black tabular-nums w-16 text-center transition-colors"
        style={{ color: finished ? '#ef4444' : urgent ? '#f97316' : isRunning ? color : '#334155' }}
      >
        {finished ? '종료!' : `${mm}:${ss}`}
      </span>

      {/* 진행 바 */}
      {!finished && (
        <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden flex-shrink-0">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${progress * 100}%`, background: urgent ? '#f97316' : color }}
          />
        </div>
      )}

      {/* 컨트롤 버튼 */}
      <div className="flex gap-1.5 ml-auto">
        <button
          onClick={toggle}
          className="px-3 py-1.5 rounded-lg text-white text-xs font-bold transition-all hover:opacity-90"
          style={{ background: finished ? '#ef4444' : color }}
        >
          {isRunning ? '일시정지' : remaining < minutes * 60 && !finished ? '재개' : finished ? '다시 시작' : '시작'}
        </button>
        <button
          onClick={reset}
          className="px-3 py-1.5 rounded-lg text-xs font-bold border-2 border-slate-200 bg-white text-slate-500 hover:border-slate-300 transition-all"
        >
          초기화
        </button>
      </div>
    </div>
  );
}
