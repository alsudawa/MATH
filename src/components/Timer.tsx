import { useState, useEffect, useRef } from 'react';

interface Props {
  color: string;
  resetSignal: string;
}

const PRESETS = [5, 10, 15, 20] as const;

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch (_) {}
}

function fmt(secs: number) {
  return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
}

export default function Timer({ color, resetSignal }: Props) {
  const [selectedMins, setSelectedMins] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Reset when sheets are regenerated
  useEffect(() => {
    clearTimer();
    setRunning(false);
    setFinished(false);
    if (selectedMins !== null) setRemaining(selectedMins * 60);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  useEffect(() => () => clearTimer(), []);

  const selectPreset = (mins: number) => {
    clearTimer();
    setSelectedMins(mins);
    setRemaining(mins * 60);
    setRunning(false);
    setFinished(false);
  };

  const start = () => {
    if (remaining === 0) return;
    setFinished(false);
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearTimer();
          setRunning(false);
          setFinished(true);
          beep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pause = () => {
    clearTimer();
    setRunning(false);
  };

  const reset = () => {
    clearTimer();
    setRunning(false);
    setFinished(false);
    if (selectedMins !== null) setRemaining(selectedMins * 60);
  };

  const isLow = running && remaining > 0 && remaining <= 60;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-slate-400 font-bold flex-shrink-0">타이머</span>
      <div className="flex gap-1">
        {PRESETS.map(m => (
          <button
            key={m}
            onClick={() => selectPreset(m)}
            className="px-2 py-1 rounded-lg text-xs font-bold border-2 transition-all"
            style={selectedMins === m
              ? { background: color, borderColor: color, color: '#fff' }
              : { background: '#fff', borderColor: '#e2e8f0', color: '#475569' }
            }
          >
            {m}분
          </button>
        ))}
      </div>

      {selectedMins !== null && (
        <>
          <div
            className={`font-mono font-black text-base tabular-nums min-w-[52px] text-center transition-colors ${
              finished ? 'text-green-500' : isLow ? 'text-red-500 animate-pulse' : 'text-slate-700'
            }`}
          >
            {finished ? '완료!' : fmt(remaining)}
          </div>
          <div className="flex gap-1">
            <button
              onClick={running ? pause : start}
              disabled={finished || (remaining === 0 && !running)}
              title={running ? '일시정지' : '시작'}
              className="w-7 h-7 rounded-lg border-2 border-slate-200 bg-white text-slate-600 hover:border-slate-300 flex items-center justify-center text-xs font-bold transition-all disabled:opacity-30"
            >
              {running ? '⏸' : '▶'}
            </button>
            <button
              onClick={reset}
              title="초기화"
              className="w-7 h-7 rounded-lg border-2 border-slate-200 bg-white text-slate-500 hover:border-slate-300 flex items-center justify-center text-sm transition-all"
            >
              ↺
            </button>
          </div>
        </>
      )}
    </div>
  );
}
