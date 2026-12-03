import { useCallback, useState } from 'react';
import {
  CALCULATION_QUESTIONS,
  COUNTING_QUESTIONS,
  DiagramHighlight,
  ELEMENT_QUESTIONS,
  EQUATION_QUESTIONS,
  FILL_BLANK_QUESTIONS,
  MODULE_META,
  ModuleId,
} from './data/tasks';
import { ParallelepipedViewer } from './components/ParallelepipedViewer';
import { QuestionResult, TaskWorkspace } from './components/TaskWorkspace';
import { FormulaReference } from './components/FormulaReference';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('elements');
  const [results, setResults] = useState<Record<string, QuestionResult>>({});
  const [diagramHighlight, setDiagramHighlight] = useState<DiagramHighlight>(
    ELEMENT_QUESTIONS[0].initialHighlight
  );
  const [formulasOpen, setFormulasOpen] = useState<boolean>(true);

  const handleRecordResult = useCallback((questionId: string, result: QuestionResult) => {
    setResults((prev) => ({
      ...prev,
      [questionId]: result,
    }));
  }, []);

  const handleClearResult = useCallback((questionId: string) => {
    setResults((prev) => {
      if (!(questionId in prev)) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }, []);

  const handleResetAll = useCallback(() => {
    setResults({});
    setActiveModule('elements');
    setDiagramHighlight(ELEMENT_QUESTIONS[0].initialHighlight);
  }, []);

  const totalCount =
    ELEMENT_QUESTIONS.length +
    FILL_BLANK_QUESTIONS.length +
    COUNTING_QUESTIONS.length +
    CALCULATION_QUESTIONS.length +
    EQUATION_QUESTIONS.length;
  const solvedCount = Object.values(results).filter((r) => r.isCorrect).length;

  const jumpToFormulas = () => {
    setFormulasOpen(true);
    const el = document.getElementById('formulas');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FF] text-slate-900">
      {/* Top Bar: 3 clean zones */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1360px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
          >
            Геометрия 10
          </a>

          <nav
            aria-label="Навигация по разделам"
            className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600"
          >
            {MODULE_META.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                  activeModule === mod.id
                    ? 'text-sky-700 border-sky-600'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                {mod.shortTitle}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={jumpToFormulas}
              className="px-4 py-2 text-xs font-bold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Формулы
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-6 flex flex-col gap-6">
        {/* Cheerful Compact Lesson Intro */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Тренажёр: Прямоугольный параллелепипед
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5">
              Практическое занятие по стереометрии для 10 класса · вращающийся 3D-чертёж с
              подсветкой элементов и мгновенной проверкой ответов
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-600 shrink-0">
            <span>Урок: 5 блоков</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-emerald-700 tabular-nums">
              Решено {solvedCount}/{totalCount}
            </span>
          </div>
        </section>

        {/* Two-Zone Sandbox Layout: Left 3D Interactive Diagram, Right Practical Tasks */}
        <section
          aria-label="Рабочая область тренажёра"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-6 lg:sticky lg:top-20">
            <ParallelepipedViewer highlight={diagramHighlight} />
          </div>

          <div className="lg:col-span-6">
            <TaskWorkspace
              activeModule={activeModule}
              onSelectModule={setActiveModule}
              results={results}
              onRecordResult={handleRecordResult}
              onClearResult={handleClearResult}
              onHighlightChange={setDiagramHighlight}
              onResetAll={handleResetAll}
            />
          </div>
        </section>

        {/* Reference Formulas Section */}
        <FormulaReference
          isOpen={formulasOpen}
          onToggle={() => setFormulasOpen((prev) => !prev)}
        />
      </main>
    </div>
  );
}
