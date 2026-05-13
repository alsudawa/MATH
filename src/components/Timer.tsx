import { useState, useEffect, useRef } from 'react';

interface Props {
  color: string;
}

export default function Timer({ color }: Props) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const reset = () => {
    setRunning(false);
    setSeconds(0);
  };

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const display = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="flex items-center gap-2 bg-white border-2 border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
      <span
        className="font-mono font-black tabular-nums text-base w-12 text-center"
        style={{ color: running ? color : '#64748b' }}
      >
        {display}
      </span>
      <button
        onClick={() => setRunning(r => !r)}
        className="px-2.5 py-1 rounded-lg text-xs font-bold border-2 transition-all"
        style={running
          ? { borderColor: color, color, background: `color-mix(in srgb, ${color} 8%, white)` }
          : { borderColor: '#e2e8f0', color: '#475569', background: 'white' }
        }
      >
        {running ? '정지' : '시작'}
      </button>
      <button
        onClick={reset}
        disabled={seconds === 0}
        className="px-2 py-1 rounded-lg text-xs font-bold border-2 border-slate-200 text-slate-400 hover:border-slate-300 transition-all disabled:opacity-30"
      >
        초기화
      </button>
    </div>
  );
}
