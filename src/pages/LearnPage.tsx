import React, { useEffect } from 'react';
import { LEARNING_MODULES } from '../data/learningModules';
import { getLearningGuide } from '../data/learningGuides';
import { LessonDiagram } from '../components/diagrams/LessonDiagram';
import { NumericalSolver } from '../components/learn/NumericalSolver';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Sliders,
} from 'lucide-react';
import { PageId } from '../types/bjt';

interface LearnPageProps {
  selectedModuleId: string;
  selectedLessonId: string;
  completedLessons: string[];
  onSelectLesson: (moduleId: string, lessonId: string) => void;
  onToggleComplete: (lessonId: string) => void;
  onRecordVisit: (concept: {
    id: string;
    title: string;
    page: PageId;
    moduleId: string;
    lessonId: string;
  }) => void;
  onLaunchLab: () => void;
  onNavigatePage: (page: PageId) => void;
}

export const LearnPage: React.FC<LearnPageProps> = ({
  selectedModuleId,
  selectedLessonId,
  completedLessons,
  onSelectLesson,
  onToggleComplete,
  onRecordVisit,
  onLaunchLab,
  onNavigatePage,
}) => {
  const currentModule =
    LEARNING_MODULES.find((m) => m.id === selectedModuleId) ?? LEARNING_MODULES[0];
  const currentLesson =
    currentModule.lessons.find((l) => l.id === selectedLessonId) ?? currentModule.lessons[0];

  const flatLessons = LEARNING_MODULES.flatMap((m) =>
    m.lessons.map((l) => ({ moduleId: m.id, lesson: l }))
  );
  const currentIdx = flatLessons.findIndex((item) => item.lesson.id === currentLesson.id);
  const prevItem = currentIdx > 0 ? flatLessons[currentIdx - 1] : null;
  const nextItem = currentIdx < flatLessons.length - 1 ? flatLessons[currentIdx + 1] : null;

  useEffect(() => {
    onRecordVisit({
      id: currentLesson.id,
      title: currentLesson.title,
      page: 'learn',
      moduleId: currentModule.id,
      lessonId: currentLesson.id,
    });
  }, [currentLesson.id, currentLesson.title, currentModule.id, onRecordVisit]);

  const isCompleted = completedLessons.includes(currentLesson.id);
  const studyGuide = getLearningGuide(currentLesson.id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Module & Lesson Index */}
      <aside className="lg:col-span-4 xl:col-span-3 lab-card lg:sticky lg:top-20 min-w-0">
        <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
          <div className="lab-label">Curriculum Index</div>
          <div className="lab-card-title mt-0.5">5 Engineering Modules</div>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto">
          {LEARNING_MODULES.map((mod) => {
            const modDone = mod.lessons.filter((l) => completedLessons.includes(l.id)).length;
            return (
              <div key={mod.id} className="p-3.5 space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-mono font-semibold text-[#42d7f5]">
                    Module 0{mod.number}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {modDone}/{mod.lessons.length}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)] px-1">
                  {mod.title}
                </div>
                <div className="space-y-1">
                  {mod.lessons.map((lesson) => {
                    const active = lesson.id === currentLesson.id;
                    const done = completedLessons.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => onSelectLesson(mod.id, lesson.id)}
                        className={`w-full text-left px-2.5 py-2 rounded-md text-xs flex items-start gap-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#42d7f5]/12 text-[#42d7f5] font-semibold border border-[#42d7f5]/35'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)] hover:text-[var(--text-primary)] border border-transparent'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                        )}
                        <span className="whitespace-normal leading-snug">{lesson.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Lesson Reading & Diagram Pane */}
      <article className="lg:col-span-8 xl:col-span-9 min-w-0">
        <div className="lab-card p-5 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <span className="text-[#42d7f5] font-semibold">
                Module 0{currentModule.number}
              </span>
              <span>/</span>
              <span>{currentModule.title}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)]">
                <Clock className="w-3.5 h-3.5" />
                {currentLesson.durationMin} min
              </span>
              <button
                onClick={() => onToggleComplete(currentLesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
                  isCompleted
                    ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                    : 'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#42d7f5]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isCompleted ? 'Completed' : 'Mark Complete'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="lab-page-title">{currentLesson.title.split(" ").slice(0, -1).join(" ")} <span className="text-[#42d7f5]">{currentLesson.title.split(" ").pop()}</span></h1>
            <p className="lab-body text-[var(--text-secondary)]">{currentLesson.summary}</p>
          </div>

          {/* Technical Diagram */}
          <LessonDiagram kind={currentLesson.diagramType} />

          {/* Interactive Numerical Solver inside Module 5 lesson */}
          {currentLesson.diagramType === 'numerical-solver' && <NumericalSolver />}

          {/* Sections */}
          <div className="space-y-6">
            {currentLesson.sections.map((sec, idx) => (
              <section key={idx} className="space-y-3">
                <h2 className="lab-section-title">{sec.heading}</h2>
                {sec.body.map((para, pIdx) => (
                  <p key={pIdx} className="lab-body text-[var(--text-secondary)]">
                    {para}
                  </p>
                ))}
                {sec.formula && (
                  <div className="bg-[var(--bg-surface-alt)] border-l-3 border-[#42d7f5] px-4 py-3 rounded-r-md lab-formula text-[var(--text-primary)]">
                    {sec.formula}
                  </div>
                )}
                {sec.callout && (
                  <div className="bg-[#5a92ff]/10 border border-[#5a92ff]/30 rounded-md p-4 space-y-1">
                    <div className="text-xs font-semibold text-[#5a92ff] dark:text-[#42d7f5]">
                      {sec.callout.label}
                    </div>
                    <p className="lab-desc text-[var(--text-primary)]">{sec.callout.text}</p>
                  </div>
                )}
              </section>
            ))}
          </div>

          <section className="study-guide lab-card p-5 sm:p-7 space-y-6" aria-labelledby="study-guide-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="lab-label text-[#42d7f5]">ENGINEERING STUDY GUIDE</p>
                <h2 id="study-guide-title" className="lab-section-title mt-1">From intuition to analysis</h2>
                <p className="lab-desc mt-2">A structured reference to pair with the lesson and diagram above.</p>
              </div>
              <span className="rounded-full border border-[#42d7f5]/30 bg-[#42d7f5]/10 px-3 py-1 font-mono text-xs text-[#42d7f5]">MODEL-BASED</span>
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <div className="study-guide-block">
                <h3 className="lab-card-title">Engineering definition</h3>
                <p className="lab-desc mt-2">{studyGuide.definition}</p>
              </div>
              <div className="study-guide-block">
                <h3 className="lab-card-title">Equations and symbols</h3>
                <ul className="mt-2 space-y-2">{studyGuide.equations.map((equation) => <li key={equation} className="lab-formula rounded-lg bg-[var(--bg-bench)] px-3 py-2 text-[#42d7f5]">{equation}</li>)}</ul>
                <p className="lab-desc mt-2">{studyGuide.symbols}</p>
              </div>
              <div className="study-guide-block">
                <h3 className="lab-card-title">Step-by-step working principle</h3>
                <ol className="mt-2 list-decimal space-y-2 pl-5">{studyGuide.steps.map((step) => <li key={step} className="lab-desc">{step}</li>)}</ol>
              </div>
              <div className="study-guide-block">
                <h3 className="lab-card-title">Worked example</h3>
                <p className="lab-desc mt-2">{studyGuide.example}</p>
              </div>
              <div className="study-guide-block">
                <h3 className="lab-card-title">Common mistakes</h3>
                <ul className="mt-2 list-disc space-y-2 pl-5">{studyGuide.mistakes.map((mistake) => <li key={mistake} className="lab-desc">{mistake}</li>)}</ul>
              </div>
              <div className="study-guide-block border-[#42d7f5]/30">
                <h3 className="lab-card-title">Examination focus</h3>
                <p className="lab-desc mt-2">{studyGuide.examPoint}</p>
              </div>
            </div>
            <details className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-bench)] p-4">
              <summary className="cursor-pointer font-semibold text-[var(--text-primary)]">Knowledge check: {studyGuide.check}</summary>
              <p className="lab-desc mt-3 border-l-2 border-[#42d7f5] pl-3">{studyGuide.answer}</p>
            </details>
            <div className="flex flex-wrap gap-2" aria-label="Related lab activities">
              {studyGuide.links.map((link) => <button key={`${link.page}-${link.label}`} onClick={() => { if (link.moduleId && link.lessonId) onSelectLesson(link.moduleId, link.lessonId); onNavigatePage(link.page); }} title={link.reason} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3 py-2 text-left text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[#42d7f5] hover:text-[#42d7f5]">{link.label}<span className="ml-2 text-[10px] text-[var(--text-muted)]">{link.reason}</span></button>)}
            </div>
          </section>

          {/* Key Takeaways */}
          <div className="bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] rounded-md p-5 space-y-3">
            <h3 className="lab-card-title">Key Engineering Takeaways</h3>
            <ul className="space-y-2">
              {currentLesson.keyTakeaways.map((point, i) => (
                <li
                  key={i}
                  className="text-sm text-[var(--text-primary)] leading-relaxed flex items-start gap-2.5"
                >
                  <span className="text-[#42d7f5] font-mono mt-0.5 shrink-0">▸</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {prevItem && (
                <button
                  onClick={() => onSelectLesson(prevItem.moduleId, prevItem.lesson.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)] text-xs font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  <span>{prevItem.lesson.title}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={onLaunchLab}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#5a92ff]/40 bg-[#5a92ff]/10 text-[#5a92ff] dark:text-[#42d7f5] text-xs font-medium hover:bg-[#5a92ff]/20 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                Test in Visual Lab
              </button>
              {nextItem && (
                <button
                  onClick={() => onSelectLesson(nextItem.moduleId, nextItem.lesson.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#42d7f5] hover:bg-[#5a92ff] text-[#07111f] text-xs font-medium cursor-pointer"
                >
                  <span>Next: {nextItem.lesson.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
