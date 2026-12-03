import React from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { FORMULA_CARDS, FormulaCard } from '../data/tasks';

interface FormulaReferenceProps {
  isOpen: boolean;
  onToggle: () => void;
}

const ACCENT_CLASSES: Record<FormulaCard['accent'], { bg: string; border: string; formula: string }> = {
  rose: {
    bg: 'bg-rose-50/70',
    border: 'border-rose-200',
    formula: 'text-rose-700',
  },
  sky: {
    bg: 'bg-sky-50/70',
    border: 'border-sky-200',
    formula: 'text-sky-700',
  },
  emerald: {
    bg: 'bg-emerald-50/70',
    border: 'border-emerald-200',
    formula: 'text-emerald-700',
  },
  amber: {
    bg: 'bg-amber-50/70',
    border: 'border-amber-200',
    formula: 'text-amber-700',
  },
  violet: {
    bg: 'bg-violet-50/70',
    border: 'border-violet-200',
    formula: 'text-violet-700',
  },
};

export const FormulaReference: React.FC<FormulaReferenceProps> = ({ isOpen, onToggle }) => {
  return (
    <section
      id="formulas"
      aria-labelledby="formulas-heading"
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 inline-flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="formulas-heading" className="text-lg font-semibold text-slate-900">
              Справочник формул по теме «Прямоугольный параллелепипед»
            </h2>
            <p className="text-sm text-slate-500">
              Основные формулы для диагонали, площадей поверхностей, объёма и формула Эйлера
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 shrink-0">
          {isOpen ? 'Свернуть' : 'Открыть'}
          {isOpen ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen && (
        <div className="px-6 pb-6 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FORMULA_CARDS.map((card) => {
            const style = ACCENT_CLASSES[card.accent];
            return (
              <div
                key={card.id}
                className={`p-4 rounded-xl border ${style.bg} ${style.border} flex flex-col justify-between gap-2`}
              >
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{card.title}</h3>
                  <p className={`mt-2 text-base font-bold font-mono tabular-nums whitespace-pre-line leading-snug ${style.formula}`}>
                    {card.formula}
                  </p>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">{card.description}</p>
              </div>
            );
          })}

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Обозначения на чертеже</h3>
              <p className="mt-2 text-sm font-mono font-semibold text-slate-800">
                a = AD, b = CD, c = AA₁
              </p>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Измерения параллелепипеда — это длины трёх рёбер, выходящих из одной вершины: длина (a),
              ширина (b) и высота (c).
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
