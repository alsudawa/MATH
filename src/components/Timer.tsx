import { useState, useEffect, useRef } from 'react';

export default function Timer({ color }: { color: string }) {
  const [display, setDisplay] = useState('00:00');
  const [running, setRunning] = useState(false);
  const savedMs = useRef(0);
  const startRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now() - savedMs.current;
    const id = setInterval(() => {
      const ms = Date.now() - startRef.current;
      savedMs.current = ms;
      const secs = Math.floor(ms / 1000);
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      setDisplay(`${mm}:${ss}`);
    }, 200);
    return () => clearInterval(id);
  }, [running]);

  const reset = () => {
    setRunning(false);
    savedMs.current = 0;
    setDisplay('00:00');
  };

  const isZero = display === '00:00' && !running;

  return (
    <div className="flex items-center gap-1.5 flex-shrink-0">
      <span
        className="font-mono font-bold text-sm tabular-nums w-12 text-center select-none"
        style={{ color: running ? color : '#94a3b8' }}
      >
        {display}
      </span>
      <button
        onClick={() => setRunning(v => !v)}
        className="px-2.5 py-1 rounded-lg border-2 text-xs font-bold transition-all"
        style={running
          ? { borderColor: color, color, background: 'white' }
          : { borderColor: '#e2e8f0', color: '#64748b', background: 'white' }
        }
        title={running ? '타이머 정지' : '타이머 시작'}
      >
        {running ? '■ 정지' : '▶ 시작'}
      </button>
      {!isZero && (
        <button
          onClick={reset}
          className="w-6 h-6 rounded-full border-2 border-slate-200 bg-white text-slate-400 text-xs font-bold hover:border-slate-300 transition-all flex items-center justify-center"
          title="타이머 초기화"
        >
          ↺
        </button>
      )}
    </div>
  );
}
