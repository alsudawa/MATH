import { useEffect, useRef, useState, useCallback } from 'react';
import { Sheet } from '../App';
import { GradeGroup, Chapter, buildAnswerURL } from '../data';
import { renderDisplay, renderWithAnswer } from '../utils';

declare const QRCode: new (el: HTMLElement, opts: object) => void;

interface Props {
  sheets: Sheet[];
  currentSheet: number;
  onNavigate: (i: number) => void;
  showAnswers: boolean;
  onToggleAnswers: () => void;
  grade: GradeGroup;
  chapter: Chapter;
  cols: number;
  sheetCount: number;
}

type TimerMode = 'up' | 'down';
const PRESET_SECONDS = [180, 300, 600] as const; // 3분, 5분, 10분

export default function PreviewSection({
  sheets, currentSheet, onNavigate,
  showAnswers, onToggleAnswers,
  grade, chapter, cols, sheetCount,
}: Props) {
  const qrRef = useRef<HTMLDivElement>(null);
  const sheet = sheets[currentSheet];

  // ===== 타이머 =====
  const [timerMode, setTimerMode] = useState<TimerMode>('up');
  const [timerPreset, setTimerPreset] = useState<number>(300);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const [showTimerPanel, setShowTimerPanel] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setTimerRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    stopTimer();
    setTimerFinished(false);
    setTimerSeconds(timerMode === 'down' ? timerPreset : 0);
  }, [stopTimer, timerMode, timerPreset]);

  useEffect(() => {
    setTimerSeconds(timerMode === 'down' ? timerPreset : 0);
    setTimerFinished(false);
    stopTimer();
  }, [timerMode, timerPreset, stopTimer]);

  useEffect(() => {
    if (!timerRunning) return;
    intervalRef.current = setInterval(() => {
      setTimerSeconds(prev => {
        if (timerMode === 'down') {
          if (prev <= 1) {
            stopTimer();
            setTimerFinished(true);
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [timerRunning, timerMode, stopTimer]);

  const toggleTimer = () => {
    if (timerFinished) { resetTimer(); return; }
    if (timerRunning) { stopTimer(); } else { setTimerRunning(true); }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  // ===== QR =====
  useEffect(() => {
    if (!qrRef.current) return;
    qrRef.current.innerHTML = '';
    new QRCode(qrRef.current, {
      text: buildAnswerURL(sheet.wid, 1),
      width: 72, height: 72,
      colorDark: '#000000', colorLight: '#ffffff',
    });
  }, [sheet.wid]);

  const gridCls = `grid gap-0 ${cols === 2 ? 'grid-cols-2' : cols === 3 ? 'grid-cols-3' : 'grid-cols-4'}`;

  const timerColor = timerFinished
    ? '#ef4444'
    : timerRunning
      ? grade.color
      : '#94a3b8';

  return (
    <section className="flex flex-col gap-4">
      {/* 툴바 */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 px-5 py-3 flex items-center gap-3 flex-wrap">
        {/* 페이지 내비 */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => onNavigate(Math.max(0, currentSheet - 1))}
            disabled={currentSheet === 0}
            className="w-8 h-8 rounded-full border-2 border-slate-200 bg-white flex items-center justify-center font-bold text-slate-500
              hover:border-slate-400 transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm"
          >
            ◀
          </button>
          <span className="font-bold text-slate-700 min-w-[44px] text-center tabular-nums text-sm">
            {currentSheet + 1} / {sheets.length}
          </span>
          <button
            onClick={() => onNavigate(Math.min(sheets.length - 1, currentSheet + 1))}
            disabled={currentSheet === sheets.length - 1}
            className="w-8 h-8 rounded-full border-2 border-slate-200 bg-white flex items-center justify-center font-bold text-slate-500
              hover:border-slate-400 transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm"
          >
            ▶
          </button>
        </div>

        {/* 타이머 */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={toggleTimer}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 font-bold text-sm tabular-nums transition-all"
            style={timerRunning || timerFinished
              ? { borderColor: timerColor, color: timerColor, background: `color-mix(in srgb, ${timerColor} 8%, white)` }
              : { borderColor: '#e2e8f0', color: '#64748b', background: '#fff' }}
          >
            <span>{timerFinished ? '⏰' : timerRunning ? '⏸' : '▶'}</span>
            <span>{formatTime(timerSeconds)}</span>
          </button>
          <button
            onClick={() => setShowTimerPanel(v => !v)}
            title="타이머 설정"
            className="w-7 h-7 rounded-lg border-2 border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:border-slate-300 transition-all text-xs"
          >
            ⚙
          </button>
          {timerRunning || timerSeconds !== (timerMode === 'down' ? timerPreset : 0) ? (
            <button
              onClick={resetTimer}
              title="초기화"
              className="w-7 h-7 rounded-lg border-2 border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:border-slate-300 transition-all text-xs"
            >
              ↺
            </button>
          ) : null}
        </div>

        <div className="flex-1" />

        {/* 액션 */}
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={onToggleAnswers}
            className="px-3 py-1.5 rounded-lg border-2 border-slate-200 bg-white text-slate-600 font-bold text-sm hover:border-slate-300 transition-all"
          >
            {showAnswers ? '정답 숨기기' : '정답 보기'}
          </button>
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg text-white font-bold text-sm transition-all hover:opacity-90"
            style={{ background: grade.color }}
          >
            🖨️ 인쇄
          </button>
        </div>
      </div>

      {/* 타이머 설정 패널 */}
      {showTimerPanel && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 px-5 py-4 flex flex-wrap items-center gap-4">
          <span className="text-sm font-bold text-slate-600">타이머 설정</span>
          <div className="flex gap-1">
            {(['up', 'down'] as TimerMode[]).map(m => (
              <button
                key={m}
                onClick={() => setTimerMode(m)}
                className="px-3 py-1 rounded-lg text-sm font-bold border-2 transition-all"
                style={timerMode === m
                  ? { background: grade.color, borderColor: grade.color, color: '#fff' }
                  : { background: '#fff', borderColor: '#e2e8f0', color: '#475569' }}
              >
                {m === 'up' ? '카운트업' : '카운트다운'}
              </button>
            ))}
          </div>
          {timerMode === 'down' && (
            <div className="flex gap-1">
              {PRESET_SECONDS.map(s => (
                <button
                  key={s}
                  onClick={() => setTimerPreset(s)}
                  className="px-3 py-1 rounded-lg text-sm font-bold border-2 transition-all"
                  style={timerPreset === s
                    ? { background: grade.color, borderColor: grade.color, color: '#fff' }
                    : { background: '#fff', borderColor: '#e2e8f0', color: '#475569' }}
                >
                  {s / 60}분
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => setShowTimerPanel(false)}
            className="ml-auto text-slate-400 hover:text-slate-600 text-sm"
          >
            닫기
          </button>
        </div>
      )}

      {/* 타이머 종료 알림 */}
      {timerFinished && (
        <div
          className="rounded-2xl px-5 py-3 text-white font-bold text-center text-sm animate-pulse"
          style={{ background: '#ef4444' }}
        >
          시간 종료! 펜을 내려놓으세요.
        </div>
      )}

      {/* 문제 카드 */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* 카드 헤더 */}
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ background: `color-mix(in srgb, ${grade.color} 7%, white)` }}
        >
          <div>
            <div className="font-bold text-slate-700">{grade.fullLabel}</div>
            <div className="text-sm text-slate-500 mt-0.5">{chapter.name}</div>
          </div>
          <div className="flex items-start gap-3">
            <div className="text-right text-xs text-slate-400 mt-1">
              <div>총 {sheet.problems.length}문제</div>
              <div>{sheetCount}장 세트</div>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div
                ref={qrRef}
                className="rounded-lg overflow-hidden"
                style={{ width: 72, height: 72 }}
              />
              <div className="font-mono font-bold tracking-widest text-[10px]" style={{ color: grade.color }}>
                {sheet.wid}
              </div>
            </div>
          </div>
        </div>

        {/* 문제 격자 */}
        <div className={`${gridCls} p-2`}>
          {sheet.problems.map((p, i) => (
            <div
              key={i}
              className="px-3 py-2 border-b border-slate-50 text-[13px] leading-loose"
            >
              <span className="text-slate-300 text-[11px] font-bold mr-1">{i + 1}.</span>
              <span
                dangerouslySetInnerHTML={{
                  __html: showAnswers
                    ? renderWithAnswer(p.display, p.answer, grade.color)
                    : renderDisplay(p.display, false),
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
