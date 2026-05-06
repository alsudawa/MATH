import { Chapter } from '../data';

interface Props {
  chapters: Chapter[];
  selected: number;
  onSelect: (idx: number) => void;
  color: string;
}

export default function ChapterSelector({ chapters, selected, onSelect, color }: Props) {
  const mixed = chapters[0]?.isMixed ? chapters[0] : null;
  const regular = mixed ? chapters.slice(1) : chapters;
  const mixedIdx = mixed ? 0 : -1;

  return (
    <div className="flex flex-col gap-2">
      {/* 전체 혼합 버튼 (전체 너비) */}
      {mixed && (() => {
        const active = selected === mixedIdx;
        return (
          <button
            onClick={() => onSelect(mixedIdx)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all duration-150 w-full font-sans ${
              active ? 'text-white shadow-md border-transparent' : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm text-slate-700'
            }`}
            style={active ? { background: color, borderColor: color } : {}}
          >
            <span
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${active ? 'bg-white/20' : 'bg-slate-100'}`}
            >
              🔀
            </span>
            <span className={`text-sm font-bold leading-snug ${active ? 'text-white' : ''}`}>
              {mixed.name}
            </span>
            <span className={`text-xs ml-1 ${active ? 'text-white/70' : 'text-slate-400'}`}>
              — 모든 챕터 랜덤 혼합
            </span>
            {active && <span className="ml-auto text-white/80 text-lg flex-shrink-0">✓</span>}
          </button>
        );
      })()}

      {/* 일반 챕터 목록 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {regular.map((ch, i) => {
          const realIdx = mixed ? i + 1 : i;
          const active = realIdx === selected;
          return (
            <button
              key={ch.id}
              onClick={() => onSelect(realIdx)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all duration-150 cursor-pointer w-full font-sans ${
                active ? 'text-white shadow-md border-transparent' : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm text-slate-700'
              }`}
              style={active ? { background: color, borderColor: color } : {}}
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0 ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {ch.id}
              </span>
              <span className={`text-sm font-semibold leading-snug ${active ? 'text-white' : ''}`}>
                {ch.name}
              </span>
              {active && <span className="ml-auto text-white/80 text-lg flex-shrink-0">✓</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
