import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CALCULATION_QUESTIONS,
  COUNTING_QUESTIONS,
  DiagramHighlight,
  ELEMENT_QUESTIONS,
  EQUATION_QUESTIONS,
  FILL_BLANK_QUESTIONS,
  MODULE_META,
  ModuleId,
} from '../data/tasks';

export interface QuestionResult {
  isCorrect: boolean;
  selectedOptionId?: string;
  selectedBlanks?: string[];
  selectedEquationId?: string;
  selectedValueId?: string;
}

interface TaskWorkspaceProps {
  activeModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
  results: Record<string, QuestionResult>;
  onRecordResult: (questionId: string, result: QuestionResult) => void;
  onClearResult: (questionId: string) => void;
  onHighlightChange: (highlight: DiagramHighlight) => void;
  onResetAll: () => void;
}

export const TaskWorkspace: React.FC<TaskWorkspaceProps> = ({
  activeModule,
  onSelectModule,
  results,
  onRecordResult,
  onClearResult,
  onHighlightChange,
  onResetAll,
}) => {
  const [questionIndexByModule, setQuestionIndexByModule] = useState<Record<ModuleId, number>>({
    elements: 0,
    fillBlank: 0,
    counting: 0,
    calculations: 0,
    equations: 0,
  });

  // Draft selections before clicking "Проверить"
  const [draftChoice, setDraftChoice] = useState<Record<string, string>>({});
  const [draftBlanks, setDraftBlanks] = useState<Record<string, string[]>>({});
  const [activeBlankSlot, setActiveBlankSlot] = useState<number>(0);
  const [draftEqStep1, setDraftEqStep1] = useState<Record<string, string>>({});
  const [draftEqStep2, setDraftEqStep2] = useState<Record<string, string>>({});

  const moduleQuestions = useMemo(() => {
    switch (activeModule) {
      case 'elements':
        return ELEMENT_QUESTIONS;
      case 'fillBlank':
        return FILL_BLANK_QUESTIONS;
      case 'counting':
        return COUNTING_QUESTIONS;
      case 'calculations':
        return CALCULATION_QUESTIONS;
      case 'equations':
        return EQUATION_QUESTIONS;
    }
  }, [activeModule]);

  const currentIdx = questionIndexByModule[activeModule] ?? 0;
  const currentQuestion = moduleQuestions[currentIdx];
  const checkedResult = results[currentQuestion.id];

  // Sync 3D diagram highlight whenever current question or checked status changes
  React.useEffect(() => {
    if (activeModule === 'elements') {
      const q = ELEMENT_QUESTIONS[currentIdx];
      onHighlightChange(checkedResult?.isCorrect ? q.solvedHighlight : q.initialHighlight);
    } else if (activeModule === 'fillBlank') {
      const q = FILL_BLANK_QUESTIONS[currentIdx];
      onHighlightChange(q.initialHighlight);
    } else if (activeModule === 'counting') {
      const q = COUNTING_QUESTIONS[currentIdx];
      onHighlightChange(checkedResult ? q.solvedHighlight : q.initialHighlight);
    } else if (activeModule === 'calculations') {
      const q = CALCULATION_QUESTIONS[currentIdx];
      onHighlightChange(checkedResult?.isCorrect ? q.solvedHighlight : q.initialHighlight);
    } else if (activeModule === 'equations') {
      const q = EQUATION_QUESTIONS[currentIdx];
      onHighlightChange(q.initialHighlight);
    }
  }, [activeModule, currentIdx, checkedResult, onHighlightChange]);

  const setModuleIndex = (idx: number) => {
    setActiveBlankSlot(0);
    setQuestionIndexByModule((prev) => ({
      ...prev,
      [activeModule]: idx,
    }));
  };

  const handleNext = () => {
    if (currentIdx < moduleQuestions.length - 1) {
      setModuleIndex(currentIdx + 1);
    } else {
      const modOrder: ModuleId[] = ['elements', 'fillBlank', 'counting', 'calculations', 'equations'];
      const nextModIdx = modOrder.indexOf(activeModule) + 1;
      if (nextModIdx < modOrder.length) {
        onSelectModule(modOrder[nextModIdx]);
      }
    }
  };

  const moduleCounts = useMemo(() => {
    const map: Record<ModuleId, { total: number; solved: number }> = {
      elements: {
        total: ELEMENT_QUESTIONS.length,
        solved: ELEMENT_QUESTIONS.filter((q) => results[q.id]?.isCorrect).length,
      },
      fillBlank: {
        total: FILL_BLANK_QUESTIONS.length,
        solved: FILL_BLANK_QUESTIONS.filter((q) => results[q.id]?.isCorrect).length,
      },
      counting: {
        total: COUNTING_QUESTIONS.length,
        solved: COUNTING_QUESTIONS.filter((q) => results[q.id]?.isCorrect).length,
      },
      calculations: {
        total: CALCULATION_QUESTIONS.length,
        solved: CALCULATION_QUESTIONS.filter((q) => results[q.id]?.isCorrect).length,
      },
      equations: {
        total: EQUATION_QUESTIONS.length,
        solved: EQUATION_QUESTIONS.filter((q) => results[q.id]?.isCorrect).length,
      },
    };
    return map;
  }, [results]);

  const totalTasks =
    ELEMENT_QUESTIONS.length +
    FILL_BLANK_QUESTIONS.length +
    COUNTING_QUESTIONS.length +
    CALCULATION_QUESTIONS.length +
    EQUATION_QUESTIONS.length;
  const totalCorrect = Object.values(results).filter((r) => r.isCorrect).length;

  const meta = MODULE_META.find((m) => m.id === activeModule)!;

  return (
    <div className="flex flex-col gap-4">
      {/* Module Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Разделы урока"
        className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl shadow-xs"
      >
        {MODULE_META.map((m) => {
          const isActive = m.id === activeModule;
          const count = moduleCounts[m.id];
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveBlankSlot(0);
                onSelectModule(m.id);
              }}
              className={`px-3 py-2 rounded-lg text-left transition-colors cursor-pointer flex flex-col gap-0.5 ${
                isActive
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="text-xs font-bold whitespace-nowrap truncate">{m.shortTitle}</span>
              <span
                className={`text-[11px] font-mono tabular-nums ${
                  isActive ? 'text-sky-100' : 'text-slate-500'
                }`}
              >
                {count.solved}/{count.total} верно
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Active Task Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col gap-5">
        {/* Module Header & Question Stepper */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold text-sky-700">{meta.title}</p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">
              {currentQuestion.title}
            </h3>
            <p className="text-xs text-slate-500 mt-1">{meta.subtitle}</p>
          </div>

          <div className="flex items-center gap-1.5" aria-label="Номера заданий">
            {moduleQuestions.map((q, idx) => {
              const res = results[q.id];
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setModuleIndex(idx)}
                  aria-label={`Задание ${idx + 1}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`w-8 h-8 rounded-lg text-xs font-bold font-mono tabular-nums transition-colors cursor-pointer border ${
                    isCurrent
                      ? 'bg-sky-600 text-white border-sky-600'
                      : res?.isCorrect
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : res && !res.isCorrect
                      ? 'bg-rose-50 text-rose-700 border-rose-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Task Body by Module Type */}
        {activeModule === 'elements' && (() => {
          const q = ELEMENT_QUESTIONS[currentIdx];
          const selected = checkedResult?.selectedOptionId ?? draftChoice[q.id] ?? '';
          return (
            <div className="flex flex-col gap-4">
              <p className="text-base font-medium text-slate-800 leading-relaxed">{q.prompt}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt) => {
                  const isSelected = selected === opt.id;
                  const isCorrectOpt = opt.id === q.correctOptionId;
                  let stateStyle =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50 hover:border-sky-300';

                  if (checkedResult) {
                    if (isCorrectOpt) {
                      stateStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                    } else if (isSelected && !isCorrectOpt) {
                      stateStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                    } else {
                      stateStyle = 'bg-slate-50/60 border-slate-200 text-slate-500';
                    }
                  } else if (isSelected) {
                    stateStyle = 'bg-sky-50 border-sky-500 text-sky-900 ring-2 ring-sky-200';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onMouseEnter={() => {
                        if (!checkedResult && opt.hoverHighlight) {
                          onHighlightChange(opt.hoverHighlight);
                        }
                      }}
                      onMouseLeave={() => {
                        if (!checkedResult) {
                          onHighlightChange(q.initialHighlight);
                        }
                      }}
                      onClick={() => {
                        if (checkedResult && !checkedResult.isCorrect) {
                          onClearResult(q.id);
                        }
                        setDraftChoice((prev) => ({ ...prev, [q.id]: opt.id }));
                        if (opt.hoverHighlight) {
                          onHighlightChange(opt.hoverHighlight);
                        }
                      }}
                      className={`p-3.5 rounded-xl border text-left font-semibold text-sm transition-all cursor-pointer flex items-center justify-between gap-2 ${stateStyle}`}
                    >
                      <span>{opt.label}</span>
                      {checkedResult && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      )}
                      {checkedResult && isSelected && !isCorrectOpt && (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={!selected}
                  onClick={() => {
                    if (!selected) return;
                    const ok = selected === q.correctOptionId;
                    onRecordResult(q.id, { isCorrect: ok, selectedOptionId: selected });
                    onHighlightChange(ok ? q.solvedHighlight : q.initialHighlight);
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-sky-600 text-white hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Проверить ответ
                </button>
                <span className="text-xs text-slate-500">
                  Наведите на вариант, чтобы подсветить его на 3D-чертеже
                </span>
              </div>
            </div>
          );
        })()}

        {activeModule === 'fillBlank' && (() => {
          const q = FILL_BLANK_QUESTIONS[currentIdx];
          const currentSlots =
            draftBlanks[q.id] ?? Array.from({ length: q.blanks.length }, () => '');
          const usedWords = new Set(currentSlots.filter(Boolean));
          const allFilled = currentSlots.every((w) => w.length > 0);

          const assignWord = (word: string) => {
            const next = [...currentSlots];
            let targetIdx = activeBlankSlot;
            if (targetIdx < 0 || targetIdx >= q.blanks.length || next[targetIdx]) {
              const firstEmpty = next.findIndex((w) => !w);
              targetIdx = firstEmpty !== -1 ? firstEmpty : 0;
            }
            next[targetIdx] = word;
            setDraftBlanks((prev) => ({ ...prev, [q.id]: next }));
            const nextEmpty = next.findIndex((w) => !w);
            if (nextEmpty !== -1) setActiveBlankSlot(nextEmpty);
          };

          const clearSlot = (slotIdx: number) => {
            const next = [...currentSlots];
            next[slotIdx] = '';
            setDraftBlanks((prev) => ({ ...prev, [q.id]: next }));
            setActiveBlankSlot(slotIdx);
          };

          return (
            <div className="flex flex-col gap-4">
              {/* Sentence with clickable slots */}
              <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-200 text-base leading-loose text-slate-800">
                {q.segments.map((seg, idx) => {
                  if (seg.type === 'text') {
                    return <span key={idx}>{seg.content}</span>;
                  }
                  const bIdx = seg.blankIndex!;
                  const val = currentSlots[bIdx];
                  const isSlotActive = activeBlankSlot === bIdx && !checkedResult;
                  const slotCorrect = checkedResult && val === q.blanks[bIdx].correctWord;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (checkedResult && !checkedResult.isCorrect) {
                          onClearResult(q.id);
                        }
                        if (val) {
                          clearSlot(bIdx);
                        } else {
                          setActiveBlankSlot(bIdx);
                        }
                      }}
                      className={`inline-flex items-center gap-1 mx-1 px-3 py-0.5 rounded-lg border text-sm font-bold transition-colors cursor-pointer align-baseline ${
                        checkedResult
                          ? slotCorrect
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                            : 'bg-rose-100 border-rose-400 text-rose-900'
                          : isSlotActive
                          ? 'bg-amber-100 border-amber-500 text-amber-900 ring-2 ring-amber-200'
                          : val
                          ? 'bg-white border-sky-400 text-sky-800 hover:bg-rose-50'
                          : 'bg-white border-dashed border-slate-400 text-slate-400 hover:border-sky-500'
                      }`}
                    >
                      {val || `пропуск ${bIdx + 1}`}
                    </button>
                  );
                })}
              </div>

              {/* Clickable word bank */}
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2">
                  Выберите слово для пропуска (нажмите на заполненный пропуск, чтобы убрать слово):
                </p>
                <div className="flex flex-wrap gap-2">
                  {q.wordBank.map((word) => {
                    const isUsed = usedWords.has(word);
                    return (
                      <button
                        key={word}
                        type="button"
                        disabled={isUsed}
                        onClick={() => {
                          if (checkedResult && !checkedResult.isCorrect) {
                            onClearResult(q.id);
                          }
                          assignWord(word);
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                          isUsed
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-white border-slate-300 text-slate-800 hover:bg-amber-50 hover:border-amber-400'
                        }`}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={!allFilled}
                  onClick={() => {
                    if (!allFilled) return;
                    const ok = q.blanks.every((b, idx) => currentSlots[idx] === b.correctWord);
                    onRecordResult(q.id, { isCorrect: ok, selectedBlanks: currentSlots });
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-sky-600 text-white hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Проверить ответ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftBlanks((prev) => ({
                      ...prev,
                      [q.id]: Array.from({ length: q.blanks.length }, () => ''),
                    }));
                    setActiveBlankSlot(0);
                  }}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Очистить
                </button>
              </div>
            </div>
          );
        })()}

        {activeModule === 'counting' && (() => {
          const q = COUNTING_QUESTIONS[currentIdx];
          const selected = checkedResult?.selectedOptionId ?? draftChoice[q.id] ?? '';
          return (
            <div className="flex flex-col gap-4">
              <p className="text-base font-medium text-slate-800 leading-relaxed">{q.prompt}</p>
              {q.isTruncatedTask && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>
                    Подсказка: покрутите модель «Спиленные вершины» слева, чтобы рассмотреть все
                    треугольные срезы и оставшиеся грани.
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt) => {
                  const isSelected = selected === opt.id;
                  const isCorrectOpt = opt.id === q.correctOptionId;
                  let stateStyle =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50 hover:border-sky-300';

                  if (checkedResult) {
                    if (isCorrectOpt) {
                      stateStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                    } else if (isSelected && !isCorrectOpt) {
                      stateStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                    }
                  } else if (isSelected) {
                    stateStyle = 'bg-sky-50 border-sky-500 text-sky-900 ring-2 ring-sky-200';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (checkedResult && !checkedResult.isCorrect) {
                          onClearResult(q.id);
                        }
                        setDraftChoice((prev) => ({ ...prev, [q.id]: opt.id }));
                      }}
                      className={`p-3.5 rounded-xl border text-left font-semibold text-sm transition-all cursor-pointer flex items-center justify-between gap-2 ${stateStyle}`}
                    >
                      <span className="tabular-nums">{opt.label}</span>
                      {checkedResult && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      )}
                      {checkedResult && isSelected && !isCorrectOpt && (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div>
                <button
                  type="button"
                  disabled={!selected}
                  onClick={() => {
                    if (!selected) return;
                    const ok = selected === q.correctOptionId;
                    onRecordResult(q.id, { isCorrect: ok, selectedOptionId: selected });
                    onHighlightChange(q.solvedHighlight);
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-sky-600 text-white hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Проверить ответ
                </button>
              </div>
            </div>
          );
        })()}

        {activeModule === 'calculations' && (() => {
          const q = CALCULATION_QUESTIONS[currentIdx];
          const selected = checkedResult?.selectedOptionId ?? draftChoice[q.id] ?? '';
          return (
            <div className="flex flex-col gap-4">
              <p className="text-base font-medium text-slate-800 leading-relaxed">{q.prompt}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  a = {q.given.a} {q.given.unit}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  b = {q.given.b} {q.given.unit}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  c = {q.given.c} {q.given.unit}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-sky-700">{q.formulaHint}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {q.options.map((opt) => {
                  const isSelected = selected === opt.id;
                  const isCorrectOpt = opt.id === q.correctOptionId;
                  let stateStyle =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50 hover:border-sky-300';

                  if (checkedResult) {
                    if (isCorrectOpt) {
                      stateStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                    } else if (isSelected && !isCorrectOpt) {
                      stateStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                    }
                  } else if (isSelected) {
                    stateStyle = 'bg-sky-50 border-sky-500 text-sky-900 ring-2 ring-sky-200';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (checkedResult && !checkedResult.isCorrect) {
                          onClearResult(q.id);
                        }
                        setDraftChoice((prev) => ({ ...prev, [q.id]: opt.id }));
                      }}
                      className={`p-3.5 rounded-xl border text-left font-bold font-mono tabular-nums text-base transition-all cursor-pointer flex items-center justify-between gap-2 ${stateStyle}`}
                    >
                      <span>{opt.label}</span>
                      {checkedResult && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      )}
                      {checkedResult && isSelected && !isCorrectOpt && (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div>
                <button
                  type="button"
                  disabled={!selected}
                  onClick={() => {
                    if (!selected) return;
                    const ok = selected === q.correctOptionId;
                    onRecordResult(q.id, { isCorrect: ok, selectedOptionId: selected });
                    onHighlightChange(ok ? q.solvedHighlight : q.initialHighlight);
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-sky-600 text-white hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Проверить ответ
                </button>
              </div>
            </div>
          );
        })()}

        {activeModule === 'equations' && (() => {
          const q = EQUATION_QUESTIONS[currentIdx];
          const eqSel = checkedResult?.selectedEquationId ?? draftEqStep1[q.id] ?? '';
          const valSel = checkedResult?.selectedValueId ?? draftEqStep2[q.id] ?? '';
          const ready = Boolean(eqSel && valSel);

          return (
            <div className="flex flex-col gap-4">
              <p className="text-base font-medium text-slate-800 leading-relaxed">{q.prompt}</p>

              {/* Step 1: Equation */}
              <div className="flex flex-col gap-2">
                <p className="text-xs font-bold text-slate-700">{q.step1Label}</p>
                <div className="grid grid-cols-1 gap-2">
                  {q.equationOptions.map((opt) => {
                    const isSelected = eqSel === opt.id;
                    const isCorrectOpt = opt.id === q.correctEquationId;
                    let stateStyle =
                      'bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50 hover:border-sky-300';

                    if (checkedResult) {
                      if (isCorrectOpt) {
                        stateStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                      } else if (isSelected && !isCorrectOpt) {
                        stateStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                    } else if (isSelected) {
                      stateStyle = 'bg-sky-50 border-sky-500 text-sky-900 ring-2 ring-sky-200';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                        if (checkedResult && !checkedResult.isCorrect) {
                          onClearResult(q.id);
                        }
                        setDraftEqStep1((prev) => ({ ...prev, [q.id]: opt.id }));
                      }}
                        className={`px-4 py-2.5 rounded-xl border text-left font-mono font-semibold text-sm tabular-nums transition-all cursor-pointer flex items-center justify-between gap-2 ${stateStyle}`}
                      >
                        <span>{opt.label}</span>
                        {checkedResult && isCorrectOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        )}
                        {checkedResult && isSelected && !isCorrectOpt && (
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Value */}
              <div className="flex flex-col gap-2">
                <p className="text-xs font-bold text-slate-700">{q.step2Label}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {q.valueOptions.map((opt) => {
                    const isSelected = valSel === opt.id;
                    const isCorrectOpt = opt.id === q.correctValueId;
                    let stateStyle =
                      'bg-slate-50 border-slate-200 text-slate-800 hover:bg-amber-50 hover:border-amber-300';

                    if (checkedResult) {
                      if (isCorrectOpt) {
                        stateStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                      } else if (isSelected && !isCorrectOpt) {
                        stateStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                    } else if (isSelected) {
                      stateStyle = 'bg-amber-50 border-amber-500 text-amber-900 ring-2 ring-amber-200';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                        if (checkedResult && !checkedResult.isCorrect) {
                          onClearResult(q.id);
                        }
                        setDraftEqStep2((prev) => ({ ...prev, [q.id]: opt.id }));
                      }}
                        className={`p-3 rounded-xl border text-center font-mono font-bold text-sm tabular-nums transition-all cursor-pointer ${stateStyle}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => {
                    if (!ready) return;
                    const ok = eqSel === q.correctEquationId && valSel === q.correctValueId;
                    onRecordResult(q.id, {
                      isCorrect: ok,
                      selectedEquationId: eqSel,
                      selectedValueId: valSel,
                    });
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-sky-600 text-white hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Проверить оба шага
                </button>
              </div>
            </div>
          );
        })()}

        {/* Immediate Feedback & Explanation Box */}
        {checkedResult && (
          <div
            role="status"
            aria-live="polite"
            className={`p-4 rounded-xl border flex flex-col gap-3 ${
              checkedResult.isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                {checkedResult.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>Верно! Отличная работа.</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                    <span>Почти! Разберите решение ниже и попробуйте снова.</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!checkedResult.isCorrect && (
                  <button
                    type="button"
                    onClick={() => onClearResult(currentQuestion.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-rose-200 text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer"
                  >
                    Попробовать снова
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  {currentIdx < moduleQuestions.length - 1 ? 'Следующее задание' : 'Следующий раздел'}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="text-sm leading-relaxed">{currentQuestion.explanation}</p>
          </div>
        )}
      </div>

      {/* Lesson Progress Footer Row */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
          <span>
            Прогресс урока:{' '}
            <strong className="font-mono tabular-nums text-slate-900">
              {totalCorrect} из {totalTasks}
            </strong>{' '}
            заданий выполнено верно
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraftChoice({});
            setDraftBlanks({});
            setDraftEqStep1({});
            setDraftEqStep2({});
            setActiveBlankSlot(0);
            onResetAll();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Начать урок заново
        </button>
      </div>
    </div>
  );
};
