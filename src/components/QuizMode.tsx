import { useState } from 'react';
import { Sheet } from '../App';
import { GradeGroup, Chapter } from '../data';
import { renderDisplay, isHtmlAnswer, normalizeForCompare, countBlanks } from '../utils';

interface Props {
  sheet: Sheet;
  grade: GradeGroup;
  chapter: Chapter;
  cols: number;
  onExit: () => void;
}

type Result = 'correct' | 'wrong' | 'unknown';

function gradeAnswer(userInputs: string[], answer: string, blankCount: number): Result {
  if (isHtmlAnswer(answer)) return 'unknown';
  if (blankCount === 1) {
    return normalizeForCompare(userInputs[0]) === normalizeForCompare(answer)
      ? 'correct' : 'wrong';
  }
  const parts = answer.split(', ').map(s => normalizeForCompare(s.replace(/^[a-z]\s*=\s*/, '')));
  return userInputs.every((v, i) => normalizeForCompare(v) === (parts[i] ?? ''))
    ? 'correct' : 'wrong';
}

export default function QuizMode({ sheet, grade, chapter, cols, onExit }: Props) {
  const [inputs, setInputs] = useState<string[][]>(
    sheet.problems.map(p => Array(countBlanks(p.display)).fill(''))
  );
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<Result[]>([]);

  const setInput = (pi: number, bi: number, val: string) => {
    setInputs(prev => {
      const next = prev.map(a => [...a]);
      next[pi][bi] = val;
      return next;
    });
  };

  const handleSubmit = () => {
    setResults(sheet.problems.map((p, pi) =>
      gradeAnswer(inputs[pi], p.answer, inputs[pi].length)
    ));
    setSubmitted(true);
  };

  const handleReset = () => {
    setInputs(sheet.problems.map(p => Array(countBlanks(p.display)).fill('')));
    setSubmitted(false);
    setResults([]);
  };

  const gradeable = sheet.problems.filter(p => !isHtmlAnswer(p.answer)).length;
  const correctCount = results.filter(r => r === 'correct').length;

  const gridCls = `grid gap-0 ${
    cols === 2 ? 'grid-cols-2' : cols === 3 ? 'grid-cols-3' : 'grid-cols-4'
  }`;

  return (
    <section className="flex flex-col gap-4">
      {/* 툴바 */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 px-5 py-3 flex items-center gap-3 flex-wrap">
        <button
          onClick={onExit}
          className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
        >
          ← 문제지로
        </button>
        <span className="font-bold text-slate-700 text-sm flex-1">{chapter.name} 퀴즈</span>
        {submitted && gradeable > 0 && (
          <span className="font-black text-base flex-shrink-0" style={{ color: grade.color }}>
            {correctCount} / {gradeable} 정답
          </span>
        )}
      </div>

      {/* 문제 격자 */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div
          className="px-6 py-3"
          style={{ background: `color-mix(in srgb, ${grade.color} 7%, white)` }}
        >
          <span className="font-bold text-slate-700 text-sm">{grade.fullLabel} · {chapter.name}</span>
        </div>
        <div className={`${gridCls} p-2`}>
          {sheet.problems.map((p, pi) => {
            const result = submitted ? results[pi] : undefined;
            const bgCls =
              result === 'correct' ? 'bg-green-50' :
              result === 'wrong' ? 'bg-red-50/60' : '';
            return (
              <div
                key={pi}
                className={`px-3 py-2 border-b border-slate-50 text-[13px] leading-loose ${bgCls}`}
              >
                <div>
                  <span className="text-slate-300 text-[11px] font-bold mr-1">{pi + 1}.</span>
                  <span dangerouslySetInnerHTML={{ __html: renderDisplay(p.display, false) }} />
                </div>
                <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                  {inputs[pi].map((val, bi) => (
                    <input
                      key={bi}
                      type="text"
                      value={val}
                      onChange={e => setInput(pi, bi, e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
                      disabled={submitted}
                      placeholder={inputs[pi].length > 1 ? `답${bi + 1}` : '답'}
                      className="border-b-2 border-slate-300 focus:border-slate-500 outline-none text-sm px-1 py-0.5 w-20 bg-transparent disabled:opacity-50"
                    />
                  ))}
                  {submitted && (
                    <span className={`text-[11px] font-bold ml-0.5 ${
                      result === 'correct' ? 'text-green-600' :
                      result === 'wrong' ? 'text-red-500' : 'text-slate-400'
                    }`}>
                      {result === 'correct' ? '✓' : result === 'unknown' ? '?' : '✗'}
                      {result !== 'correct' && (
                        <span
                          className="ml-1 font-normal text-slate-500"
                          dangerouslySetInnerHTML={{ __html: p.answer }}
                        />
                      )}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 액션 버튼 */}
      {!submitted ? (
        <button
          onClick={handleSubmit}
          className="w-full py-3 rounded-2xl text-white font-black text-base transition-all hover:opacity-90"
          style={{ background: grade.color }}
        >
          채점하기
        </button>
      ) : (
        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="flex-1 py-3 rounded-2xl border-2 border-slate-200 bg-white text-slate-600 font-bold transition-all hover:border-slate-300"
          >
            다시 풀기
          </button>
          <button
            onClick={onExit}
            className="flex-1 py-3 rounded-2xl text-white font-bold transition-all hover:opacity-90"
            style={{ background: grade.color }}
          >
            새 문제 생성
          </button>
        </div>
      )}
    </section>
  );
}
