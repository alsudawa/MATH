import { useEffect, useRef, useState, useCallback } from 'react';
import { Sheet } from '../App';
import { GradeGroup, Chapter, buildAnswerURL, buildURL } from '../data';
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

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function PreviewSection({
  sheets, currentSheet, onNavigate,
  showAnswers, onToggleAnswers,
  grade, chapter, cols, sheetCount,
  onRegenerate,
}: Props) {
  const qrRef = useRef<HTMLDivElement>(null);
  const sheet = sheets[currentSheet];

  // Timer
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  // URL copy feedback
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!qrRef.current) return;
    qrRef.current.innerHTML = '';
    new QRCode(qrRef.current, {
      text: buildAnswerURL(sheet.wid, 1),
      width: 72, height: 72,
      colorDark: '#000000', colorLight: '#ffffff',
    });
  }, [sheet.wid]);

  // Timer interval
  useEffect(() => {
    if (running) {
      timerRef.current = window.setInterval(() => setElapsed(e => e + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [running]);

  // Reset timer when new problems are generated
  useEffect(() => {
    setRunning(false);
    setElapsed(0);
  }, [sheets]);

  const handleCopyURL = useCallback(() => {
    const url = buildURL(sheet.wid, sheets.length);
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [sheet.wid, sheets.length]);

  const gridCls = `grid gap-0 ${cols === 2 ? 'grid-cols-2' : cols === 3 ? 'grid-cols-3' : 'grid-cols-4'}`;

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
        <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 flex-shrink-0">
          <span className="font-mono font-bold text-sm tabular-nums w-12 text-center text-slate-700">
            {formatTime(elapsed)}
          </span>
          <button
            onClick={() => setRunning(r => !r)}
            className="w-6 h-6 rounded flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors text-xs"
            title={running ? '일시정지' : '시작'}
          >
            {running ? '⏸' : '▶'}
          </button>
          <button
            onClick={() => { setRunning(false); setElapsed(0); }}
            className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
            title="초기화"
            style={{ fontSize: 14 }}
          >
            ↺
          </button>
        </div>

        <div className="flex-1" />

        {/* 액션 버튼 */}
        <div className="flex gap-2 flex-shrink-0 flex-wrap">
          <button
            onClick={handleCopyURL}
            className="px-3 py-1.5 rounded-lg border-2 border-slate-200 bg-white text-slate-600 font-bold text-sm hover:border-slate-300 transition-all"
            title="현재 문제 URL 복사"
          >
            {copied ? '✓ 복사됨' : '🔗 공유'}
          </button>
          <button
            onClick={onRegenerate}
            className="px-3 py-1.5 rounded-lg border-2 border-slate-200 bg-white text-slate-600 font-bold text-sm hover:border-slate-300 transition-all"
            title="같은 설정으로 새 문제 만들기"
          >
            🔄 새 문제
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

      {/* 진행 도트 (≤12장일 때) */}
      {sheets.length > 1 && sheets.length <= 12 && (
        <div className="flex justify-center gap-1.5">
          {sheets.map((_, i) => (
            <button
              key={i}
              onClick={() => onNavigate(i)}
              className="rounded-full transition-all duration-200"
              style={{
                width: i === currentSheet ? 20 : 8,
                height: 8,
                background: i === currentSheet ? grade.color : '#cbd5e1',
              }}
            />
          ))}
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
