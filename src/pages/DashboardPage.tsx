import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  CircuitBoard,
  Cpu,
  FlaskConical,
  Gauge,
  LineChart,
  Play,
  Sliders,
} from 'lucide-react';
import { LEARNING_MODULES } from '../data/learningModules';
import { PRACTICAL_EXPERIMENTS } from '../data/practicalExperiments';
import { LabProgressState } from '../hooks/useLabProgress';
import { PageId } from '../types/bjt';
import { BjtCarrierCanvas } from '../components/lab/BjtCarrierCanvas';
import { simulateBjt } from '../simulation/bjtModel';

interface DashboardPageProps {
  progress: LabProgressState;
  onNavigate: (page: PageId, opts?: { moduleId?: string; lessonId?: string; expId?: string }) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ progress, onNavigate }) => {
  const previewSim = useMemo(
    () =>
      simulateBjt({
        type: 'NPN',
        vbeDrive: 0.72,
        vceSupply: 5,
        ibTargetUa: 60,
        driveMode: 'voltage',
        betaF: 100,
        betaR: 3,
        forceReverseActive: false,
      }),
    []
  );

  const totalLessons = LEARNING_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedCount = progress.completedLessons.length;
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const bestQuizAvg = (() => {
    const vals = Object.values(progress.quizBestScore);
    if (vals.length === 0) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  })();

  return (
    <div className="dashboard-page mx-auto w-full max-w-[1440px] space-y-12 lg:space-y-16">
      {/* Hero */}
      <section className="lab-card overflow-hidden border-[#263B53] bg-[#101D2E] shadow-xl shadow-[#101D2E]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-center gap-7 px-5 py-8 sm:px-8 sm:py-10 lg:col-span-7 xl:px-12 xl:py-12">
            <div className="space-y-5">
              <span className="inline-flex w-fit items-center rounded-full border border-[#E9AD58]/35 bg-[#E9AD58]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E9AD58]">
                Workbench · BJT LAB v1.0
              </span>
              <p className="text-xs font-medium tracking-wide text-[#C2CFDC]">Understand Electronics. Experiment. Discover.</p>
              <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-[#F4F6F8] sm:text-5xl xl:text-[3.5rem]">
                Bipolar Junction Transistor <span className="text-[#27B7A5]">Engineering Laboratory</span>
              </h1>
              <p className="max-w-xl text-[15px] leading-7 text-[#D5DFE8] sm:text-base sm:leading-8">
                Explore carrier transport, junction depletion, operating regions, and characteristic curves through interactive lessons and hands-on simulations for B.Tech ECE and electronics study.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => onNavigate('lab')}
                className="group flex min-h-32 cursor-pointer flex-col justify-between rounded-xl bg-[#27B7A5] p-4 text-left text-[#101D2E] shadow-lg shadow-black/10 transition hover:bg-[#35c5b3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9AD58] sm:p-5"
              >
                <span className="flex w-full items-center justify-between">
                  <Activity className="h-5 w-5" />
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
                <span>
                  <span className="block text-sm font-bold sm:text-base">Explore the Visual BJT Lab</span>
                  <span className="mt-1 block text-xs leading-relaxed text-[#163A3B] sm:text-sm">Watch carriers move through an animated transistor.</span>
                </span>
              </button>

              <button
                onClick={() => onNavigate('learn', { moduleId: 'mod-5', lessonId: 'm5-numerical-solver' })}
                className="group flex min-h-32 cursor-pointer flex-col justify-between rounded-xl border border-[#8194A8]/35 bg-[#263B53] p-4 text-left text-[#F4F6F8] transition hover:border-[#E9AD58]/65 hover:bg-[#2D4662] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9AD58] sm:p-5"
              >
                <span className="flex w-full items-center justify-between text-[#E9AD58]">
                  <Calculator className="h-5 w-5" />
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
                <span>
                  <span className="block text-sm font-bold sm:text-base">Interactive Numerical Problem Solver</span>
                  <span className="mt-1 block text-xs leading-relaxed text-[#D5DFE8] sm:text-sm">Work through bias and load-line problems step by step.</span>
                </span>
              </button>
            </div>

            <button
              onClick={() =>
                onNavigate('learn', {
                  moduleId: progress.lastLesson?.moduleId ?? 'mod-1',
                  lessonId: progress.lastLesson?.lessonId ?? 'm1-what-is-transistor',
                })
              }
              className="inline-flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-[#D5DFE8] transition hover:text-[#F4F6F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9AD58]"
            >
              <Play className="h-4 w-4 text-[#E9AD58]" />
              Continue {progress.lastLesson?.title ? `learning: ${progress.lastLesson.title}` : 'with Module 1'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Animated preview is kept on wider screens so mobile actions stay near the top. */}
          <div className="hidden min-w-0 flex-col justify-center gap-3 border-l border-[#E9AD58]/15 bg-[#263B53]/55 p-5 lg:col-span-5 lg:flex xl:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F6F8]">Carrier transport preview</span>
              <span className="rounded-full border border-[#27B7A5]/35 bg-[#27B7A5]/10 px-2.5 py-1 font-mono text-[10px] text-[#74D9CB]">NPN · ACTIVE</span>
            </div>
            <div className="min-w-0 overflow-hidden rounded-xl border border-[#8194A8]/20 shadow-2xl shadow-black/20">
              <BjtCarrierCanvas
                sim={previewSim}
                isPlaying
                showElectrons
                showHoles
                showConventionalCurrent
                showProcessLabels
              />
            </div>
            <p className="text-xs leading-relaxed text-[#C2CFDC]">Follow emitter injection, base recombination, and collector capture in the Visual BJT Lab.</p>
          </div>
        </div>
      </section>

      {/* Quick Access to Practical Laboratory & Core Workspaces */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="lab-section-title">Explore BJT LAB</h2>
          <span className="text-xs font-mono text-[var(--text-muted)]">5 workspaces · Quiz &amp; assessment</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[
            {
              page: 'lab' as PageId,
              code: 'INST-01',
              title: 'Visual BJT Lab',
              desc: 'Live NPN/PNP electron and hole carrier flow with junction depletion widths.',
              icon: Cpu,
              accent: 'text-[#27B7A5]',
            },
            {
              page: 'regions' as PageId,
              code: 'INST-02',
              title: 'Operating Regions',
              desc: 'Interactive transitions across Cut-off, Active, Saturation, and Reverse Active.',
              icon: Sliders,
              accent: 'text-[#27B7A5]',
            },
            {
              page: 'graphs' as PageId,
              code: 'INST-03',
              title: 'Graph Analyzer',
              desc: 'Input and output curve families, Q-point tracking, and live DC load line.',
              icon: LineChart,
              accent: 'text-[#27B7A5]',
            },
            {
              page: 'circuits' as PageId,
              code: 'INST-04',
              title: 'Circuit Bench',
              desc: 'Wire switches, CE amplifiers, LED drivers, and inspect multimeter nodes.',
              icon: CircuitBoard,
              accent: 'text-[#E9AD58]',
            },
            {
              page: 'practicals' as PageId,
              code: 'INST-05',
              title: 'ECE Practicals',
              desc: 'Structured lab manual, observation logging, plots, and viva preparation.',
              icon: FlaskConical,
              accent: 'text-[#27B7A5]',
            },
            {
              page: 'quiz' as PageId,
              code: 'ASSESS',
              title: 'Quiz & Assessment',
              desc: 'Check understanding with focused questions and saved best scores.',
              icon: CheckCircle2,
              accent: 'text-[#E9AD58]',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.page}
                onClick={() => onNavigate(tool.page)}
                className="group flex cursor-pointer flex-col justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#27B7A5]/60 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9AD58] xl:p-5"
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[var(--text-muted)]">{tool.code}</span>
                    <Icon className={`w-4 h-4 shrink-0 ${tool.accent}`} />
                  </div>
                  <h3 className="lab-card-title transition-colors group-hover:text-[#27B7A5]">
                    {tool.title}
                  </h3>
                  <p className="lab-desc leading-relaxed">{tool.desc}</p>
                </div>
                <div className="pt-4 mt-1 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-medium text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                  <span>{tool.page === 'quiz' ? 'Start a quiz' : 'Open workspace'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Progress summary */}
      <section aria-labelledby="dashboard-progress-title" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#805D27] dark:text-[#E9AD58]">Your learning journey</p>
            <h2 id="dashboard-progress-title" className="lab-section-title">Progress at a glance</h2>
          </div>
          <span className="text-sm text-[var(--text-secondary)]">Pick up where you left off, or choose a new challenge.</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-[#263B53] bg-[#101D2E] p-5 text-[#F4F6F8] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#D5DFE8]">Curriculum progress</p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#74D9CB]">{pct}%</p>
                <p className="mt-1 text-xs text-[#C2CFDC]">{completedCount} of {totalLessons} lessons completed</p>
              </div>
              <BookOpen className="h-5 w-5 text-[#27B7A5]" />
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#263B53]" role="progressbar" aria-label="Curriculum progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <div className="h-full rounded-full bg-[#27B7A5] transition-all duration-300" style={{ width: `${pct}%` }} />
            </div>
          </article>

          <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Practical experiments</p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {progress.completedExperiments.length}<span className="text-lg text-[var(--text-muted)]"> / {PRACTICAL_EXPERIMENTS.length}</span>
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Lab logs saved</p>
              </div>
              <FlaskConical className="h-5 w-5 text-[#805D27] dark:text-[#E9AD58]" />
            </div>
            <button onClick={() => onNavigate('practicals')} className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#267F76] transition hover:text-[#27B7A5] dark:text-[#74D9CB]">
              View practicals <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </article>
        </div>
      </section>

      {/* BJT Learning Roadmap */}
      <section className="lab-card min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 shrink-0 text-[#27B7A5]" />
            <h2 className="lab-section-title">BJT Learning Roadmap</h2>
          </div>
          <button onClick={() => onNavigate('learn')} className="cursor-pointer text-xs font-medium text-[#267F76] hover:underline dark:text-[#74D9CB]">
            Open full curriculum →
          </button>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {LEARNING_MODULES.map((mod) => {
            const modDone = mod.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
            const modPct = Math.round((modDone / mod.lessons.length) * 100);

            return (
              <div key={mod.id} className="space-y-5 p-5 transition-colors hover:bg-[var(--bg-surface-alt)]/40 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] font-mono text-xs font-semibold text-[var(--text-primary)]">
                      0{mod.number}
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <h3 className="lab-card-title">{mod.title}</h3>
                      <p className="lab-desc leading-relaxed">{mod.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <div className="text-right">
                      <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">{modDone}/{mod.lessons.length}</div>
                      <div className="font-mono text-xs text-[var(--text-muted)]">{modPct}% done</div>
                    </div>
                    <button
                      onClick={() => onNavigate('learn', { moduleId: mod.id, lessonId: mod.lessons[0].id })}
                      className="cursor-pointer rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[#27B7A5]"
                    >
                      Study
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 sm:pl-12">
                  {mod.lessons.map((lesson) => {
                    const done = progress.completedLessons.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => onNavigate('learn', { moduleId: mod.id, lessonId: lesson.id })}
                        className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-normal rounded-md border px-2.5 py-1 text-left text-xs transition-colors ${
                          done
                            ? 'border-[#27B7A5]/35 bg-[#27B7A5]/10 text-[#267F76] dark:text-[#74D9CB]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                        <span>{lesson.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommended experiments */}
      <section aria-labelledby="dashboard-experiments-title" className="lab-card">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <FlaskConical className="h-5 w-5 shrink-0 text-[#805D27] dark:text-[#E9AD58]" />
            <h2 id="dashboard-experiments-title" className="lab-section-title">Recommended Experiments</h2>
          </div>
          <button onClick={() => onNavigate('practicals')} className="shrink-0 cursor-pointer text-xs font-medium text-[#267F76] hover:underline dark:text-[#74D9CB]">
            All labs
          </button>
        </div>
        <div className="divide-y divide-[var(--border-subtle)]">
          {PRACTICAL_EXPERIMENTS.map((exp) => {
            const isDone = progress.completedExperiments.includes(exp.id);
            return (
              <button
                key={exp.id}
                onClick={() => onNavigate('practicals', { expId: exp.id })}
                className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left transition-colors hover:bg-[var(--bg-surface-alt)]/50 sm:px-6"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#267F76] dark:text-[#74D9CB]">{exp.number}</span>
                    {isDone && <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">Logged</span>}
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{exp.title}</div>
                  <p className="lab-desc leading-relaxed">{exp.objective}</p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:gap-8">
        {/* Quiz and assessment */}
        <section aria-labelledby="dashboard-quiz-title" className="lab-card xl:col-span-4">
          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#E9AD58]/15 p-2 text-[#805D27] dark:text-[#E9AD58]"><CheckCircle2 className="h-5 w-5" /></div>
              <div>
                <h2 id="dashboard-quiz-title" className="lab-card-title">Quiz &amp; assessment</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Review what you have learned.</p>
              </div>
            </div>
            <div className="flex items-end justify-between gap-3">
              <span className="text-sm text-[var(--text-secondary)]">Best score average</span>
              <span className="font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">{bestQuizAvg !== null ? `${bestQuizAvg}%` : 'Not attempted'}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-surface-alt)]" role="progressbar" aria-label="Best quiz score average" aria-valuemin={0} aria-valuemax={100} aria-valuenow={bestQuizAvg ?? 0}>
              <div className="h-full rounded-full bg-[#E9AD58] transition-all duration-300" style={{ width: `${bestQuizAvg ?? 0}%` }} />
            </div>
            <button onClick={() => onNavigate('quiz')} className="inline-flex items-center gap-2 rounded-lg bg-[#263B53] px-4 py-2.5 text-sm font-semibold text-[#F4F6F8] transition hover:bg-[#344D68] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9AD58]">
              Start a quiz <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Recently explored concepts */}
        <section aria-labelledby="dashboard-recent-title" className="lab-card min-w-0 xl:col-span-8">
          <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-5 py-5 sm:px-6">
            <Gauge className="h-5 w-5 shrink-0 text-[#263B53] dark:text-[#C2CFDC]" />
            <h2 id="dashboard-recent-title" className="lab-section-title">Recently Explored</h2>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {progress.recentConcepts.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.page, { moduleId: item.moduleId, lessonId: item.lessonId })}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[var(--bg-surface-alt)]/50 sm:px-6"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--text-primary)]">{item.title}</div>
                  <div className="font-mono text-xs capitalize text-[var(--text-muted)]">{item.page}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
