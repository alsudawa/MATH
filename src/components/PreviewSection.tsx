import { useEffect, useRef, useState } from 'react';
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
  onRegenerate: () => void;
}

export default function PreviewSection({
  sheets, currentSheet, onNavigate,
  showAnswers, onToggleAnswers,
  grade, chapter, cols, sheetCount, onRegenerate,
}: Props) {
  const qrRef = useRef<HTMLDivElement>(null);
  const sheet = sheets[currentSheet];

  useEffect(() => {
    if (!qrRef.current) return;
    qrRef.current.innerHTML = '';
    new QRCode(qrRef.current, {
      text: buildAnswerURL(sheet.wid, 1),
      width: 72, height: 72,
      colorDark: '#000000', colorLight: '#ffffff',
    });
  }, [sheet.wid]);

  // 링크 복사
  const [copied, setCopied] = useState(false);
  const handleCopyURL = () => {
    navigator.clipboard.writeText(location.href).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 스톱워치 타이머
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 새 문제 세트가 생성되면 타이머 초기화
  const firstWid = sheets[0]?.wid;
  useEffect(() => {
    setTimerSeconds(0);
    setTimerRunning(false);
  }, [firstWid]);

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(s => s + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [timerRunning]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const gridCls = `grid gap-0 ${cols === 2 ? 'grid-cols-2' : cols === 3 ? 'grid-cols-3' : 'grid-cols-4'}`;

  return (
    <section className="flex flex-col gap-3">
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

        <div className="flex-1" />

        {/* 액션 버튼들 */}
        <div className="flex gap-2 flex-shrink-0 flex-wrap">
          <button
            onClick={onRegenerate}
            title="같은 설정으로 새 문제 생성"
            className="px-3 py-1.5 rounded-lg border-2 border-slate-200 bg-white text-slate-600 font-bold text-sm hover:border-slate-300 hover:bg-slate-50 transition-all"
          >
            🔄 새 문제
          </button>
          <button
            onClick={handleCopyURL}
            title="현재 문제지 링크 복사"
            className="px-3 py-1.5 rounded-lg border-2 font-bold text-sm transition-all"
            style={copied
              ? { borderColor: grade.color, color: grade.color, background: `color-mix(in srgb, ${grade.color} 8%, white)` }
              : { borderColor: '#e2e8f0', color: '#475569', background: '#fff' }
            }
          >
            {copied ? '✓ 복사됨' : '🔗 링크'}
          </button>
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

      {/* 타이머 바 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 px-4 py-2.5 flex items-center gap-3">
        <span className="text-base">⏱</span>
        <span className="font-mono font-bold text-lg text-slate-700 tabular-nums min-w-[52px]">
          {formatTime(timerSeconds)}
        </span>
        <button
          onClick={() => setTimerRunning(r => !r)}
          className="px-3 py-1 rounded-lg border-2 font-bold text-xs transition-all"
          style={timerRunning
            ? { borderColor: grade.color, color: grade.color, background: `color-mix(in srgb, ${grade.color} 8%, white)` }
            : { borderColor: '#e2e8f0', color: '#64748b', background: '#fff' }
          }
        >
          {timerRunning ? '⏸ 일시정지' : '▶ 시작'}
        </button>
        <button
          onClick={() => { setTimerSeconds(0); setTimerRunning(false); }}
          disabled={timerSeconds === 0 && !timerRunning}
          className="px-3 py-1 rounded-lg border-2 border-slate-200 bg-white text-slate-400 font-bold text-xs hover:border-slate-300 transition-all disabled:opacity-30"
        >
          ↺ 초기화
        </button>
        <div className="flex-1" />
        {timerSeconds > 0 && !timerRunning && (
          <span className="text-xs text-slate-400 tabular-nums">
            {Math.floor(timerSeconds / 60) > 0
              ? `${Math.floor(timerSeconds / 60)}분 ${timerSeconds % 60}초`
              : `${timerSeconds}초`} 소요
          </span>
        )}
      </div>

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
