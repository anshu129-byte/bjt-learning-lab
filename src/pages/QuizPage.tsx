import React, { useMemo, useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { DifficultyLevel, QuizQuestion } from '../types/bjt';
import { CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { PageHeader, PanelHeader } from '../components/ui/InstrumentPanel';

interface QuizPageProps {
  bestScores: Record<string, number>;
  onRecordScore: (difficulty: string, pct: number) => void;
}

export const QuizPage: React.FC<QuizPageProps> = ({ bestScores, onRecordScore }) => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'All'>('Beginner');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    if (difficulty === 'All') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.difficulty === difficulty);
  }, [difficulty]);

  const activeQ: QuizQuestion | undefined = questions[currentIdx];

  const switchDifficulty = (nextDiff: DifficultyLevel | 'All') => {
    setDifficulty(nextDiff);
    setCurrentIdx(0);
    setAnswers({});
    setFinished(false);
  };

  const selectOption = (optIdx: number) => {
    if (!activeQ || answers[activeQ.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [activeQ.id]: optIdx }));
  };

  const nextQuestion = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
      const pct = Math.round((correctCount / questions.length) * 100);
      onRecordScore(difficulty, pct);
      setFinished(true);
    }
  };

  const restartQuiz = () => {
    setCurrentIdx(0);
    setAnswers({});
    setFinished(false);
  };

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctSoFar = questions.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <PageHeader
        code="EVAL-01 · Engineering Assessment"
        title="Quiz & Assessment"
        subtitle="Test conceptual mastery, schematic reading, operating-region identification, and numerical problem solving."
        right={
          <div className="flex flex-wrap rounded-md border border-[var(--border-subtle)] overflow-hidden text-xs font-mono">
            {(['Beginner', 'Intermediate', 'Advanced', 'All'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => switchDifficulty(lvl)}
                className={`px-3.5 py-2 cursor-pointer transition-colors ${
                  difficulty === lvl
                    ? 'bg-[#42d7f5] text-[#07111f] font-semibold'
                    : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lvl}
                {bestScores[lvl] !== undefined ? ` (${bestScores[lvl]}%)` : ''}
              </button>
            ))}
          </div>
        }
      />

      {finished ? (
        <div className="lab-card p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#42d7f5]/15 border border-[#42d7f5]/30 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7 text-[#42d7f5]" />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono text-[var(--text-muted)]">
              Assessment Complete · {difficulty}
            </div>
            <div className="lab-page-title">
              {correctSoFar} / {questions.length} Correct (
              {Math.round((correctSoFar / questions.length) * 100)}%)
            </div>
          </div>
          <p className="lab-body text-[var(--text-secondary)] max-w-md mx-auto">
            {correctSoFar === questions.length
              ? 'Outstanding engineering accuracy across all conceptual, schematic, and numerical problems.'
              : 'Review any missed explanations in the modules or verify them interactively in the Visual BJT Lab.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={restartQuiz}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#42d7f5] hover:bg-[#5a92ff] text-[#07111f] text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Retry Level
            </button>
            {difficulty === 'Beginner' && (
              <button
                onClick={() => switchDifficulty('Intermediate')}
                className="px-4 py-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-medium cursor-pointer"
              >
                Advance to Intermediate →
              </button>
            )}
            {difficulty === 'Intermediate' && (
              <button
                onClick={() => switchDifficulty('Advanced')}
                className="px-4 py-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-medium cursor-pointer"
              >
                Advance to Advanced →
              </button>
            )}
          </div>
        </div>
      ) : activeQ ? (
        <div className="lab-card">
          <PanelHeader
            code={`Question ${currentIdx + 1} of ${questions.length}`}
            title={`${activeQ.difficulty} · ${activeQ.category}`}
            right={
              <span className="text-xs font-mono text-[var(--text-muted)]">
                Score: {correctSoFar}/{answeredCount}
              </span>
            }
          />

          <div className="p-5 sm:p-7 space-y-6">
            <h2 className="lab-section-title">{activeQ.prompt}</h2>

            {activeQ.diagramHint && (
              <div className="bg-[var(--bg-bench)] border border-[var(--border-bench)] rounded-md p-5 flex items-center justify-center">
                {activeQ.diagramHint.kind === 'npn-symbol' && (
                  <svg viewBox="0 0 240 135" className="w-56 h-auto">
                    <circle cx="110" cy="68" r="42" fill="#0f172a" stroke="#64748b" />
                    <line x1="48" y1="68" x2="94" y2="68" stroke="#e2e8f0" strokeWidth="2.5" />
                    <line x1="94" y1="42" x2="94" y2="94" stroke="#e2e8f0" strokeWidth="4" />
                    <line x1="94" y1="54" x2="136" y2="30" stroke="#e2e8f0" strokeWidth="2.5" />
                    <line x1="94" y1="82" x2="136" y2="106" stroke="#e2e8f0" strokeWidth="2.5" />
                    <polygon points="122,98 134,105 127,92" fill="#42d7f5" />
                    <text x="32" y="72" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
                      ?
                    </text>
                    <text x="146" y="34" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
                      Top
                    </text>
                    <text x="146" y="110" fill="#42d7f5" fontSize="11" fontFamily="IBM Plex Mono">
                      Bottom (Arrow)
                    </text>
                  </svg>
                )}

                {activeQ.diagramHint.kind === 'junction-bias' && (
                  <div className="font-mono text-xs text-slate-200 flex flex-wrap items-center justify-center gap-4">
                    <div className="px-3.5 py-2 rounded bg-[var(--bg-bench-panel)] border border-emerald-500/40 text-emerald-300">
                      {activeQ.diagramHint.vbe}
                    </div>
                    <div className="px-3.5 py-2 rounded bg-[var(--bg-bench-panel)] border border-sky-500/40 text-sky-300">
                      {activeQ.diagramHint.vbc}
                    </div>
                  </div>
                )}

                {activeQ.diagramHint.kind === 'cb-config' && (
                  <svg viewBox="0 0 280 110" className="w-72 h-auto">
                    <rect x="16" y="16" width="248" height="78" rx="4" fill="#181c23" stroke="#5a92ff" />
                    <text x="140" y="45" textAnchor="middle" fill="#42d7f5" fontSize="11" fontFamily="IBM Plex Mono">
                      IN: EMITTER → OUT: COLLECTOR
                    </text>
                    <text x="140" y="68" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
                      COMMON REFERENCE: BASE (GND)
                    </text>
                  </svg>
                )}
              </div>
            )}

            <div className="space-y-3">
              {activeQ.options.map((opt, idx) => {
                const chosen = answers[activeQ.id];
                const isAnswered = chosen !== undefined;
                const isCorrect = idx === activeQ.correctIndex;
                const isSelected = chosen === idx;

                let btnClass =
                  'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)]';
                if (isAnswered) {
                  if (isCorrect) {
                    btnClass =
                      'bg-emerald-500/12 border-emerald-500/50 text-emerald-700 dark:text-emerald-300';
                  } else if (isSelected) {
                    btnClass = 'bg-rose-500/12 border-rose-500/50 text-rose-700 dark:text-rose-300';
                  } else {
                    btnClass =
                      'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-75';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => selectOption(idx)}
                    className={`w-full text-left px-4 py-3.5 rounded-md border text-sm sm:text-base flex items-center justify-between gap-3 transition-colors ${
                      !isAnswered ? 'cursor-pointer' : 'cursor-default'
                    } ${btnClass}`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="font-mono text-xs font-semibold opacity-75 mt-1 shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </div>
                    {isAnswered && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {answers[activeQ.id] !== undefined && (
              <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-5 space-y-3">
                <div
                  className={`text-xs font-mono font-semibold ${
                    answers[activeQ.id] === activeQ.correctIndex
                      ? 'text-emerald-500'
                      : 'text-rose-500'
                  }`}
                >
                  {answers[activeQ.id] === activeQ.correctIndex
                    ? 'Correct Answer'
                    : 'Incorrect — Review Explanation'}
                </div>
                <p className="lab-body text-[var(--text-secondary)]">{activeQ.explanation}</p>
                <div className="flex justify-end pt-1">
                  <button
                    onClick={nextQuestion}
                    className="px-4 py-2 rounded-md bg-[#42d7f5] hover:bg-[#5a92ff] text-[#07111f] text-xs font-medium cursor-pointer"
                  >
                    {currentIdx < questions.length - 1 ? 'Next Question →' : 'Finish Assessment'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
