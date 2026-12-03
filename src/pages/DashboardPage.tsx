import React from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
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

interface DashboardPageProps {
  progress: LabProgressState;
  onNavigate: (page: PageId, opts?: { moduleId?: string; lessonId?: string; expId?: string }) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ progress, onNavigate }) => {
  const totalLessons = LEARNING_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedCount = progress.completedLessons.length;
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const bestQuizAvg = (() => {
    const vals = Object.values(progress.quizBestScore);
    if (vals.length === 0) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  })();

  return (
    <div className="dashboard-page space-y-10 lg:space-y-12 px-2 sm:px-4 xl:px-5">
      {/* Hero & Progress Telemetry */}
      <section className="lab-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-[#42d7f5]/12 text-[#42d7f5] border border-[#42d7f5]/30 font-medium">
                  Workbench · BJT-LAB v1.0
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  Understand Electronics. Experiment. Discover.
                </span>
              </div>
              <h1 className="lab-page-title">
                Bipolar Junction Transistor <span className="text-[#42d7f5]">Engineering Laboratory</span>
              </h1>
              <p className="lab-body text-[var(--text-secondary)] max-w-2xl">
                Explore carrier transport, junction depletion mechanics, operating regimes, and
                characteristic curves through live interactive apparatus built for B.Tech ECE and
                electronics engineering mastery.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('lab')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#42d7f5] hover:bg-[#5a92ff] text-[#07111f] text-sm font-medium transition-colors cursor-pointer"
              >
                <Activity className="w-4 h-4" />
                Launch Visual BJT Lab
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  onNavigate('learn', {
                    moduleId: progress.lastLesson?.moduleId ?? 'mod-1',
                    lessonId: progress.lastLesson?.lessonId ?? 'm1-what-is-transistor',
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-medium transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 text-[#5a92ff] dark:text-[#42d7f5]" />
                <span>Continue: {progress.lastLesson?.title ?? 'Module 1'}</span>
              </button>
            </div>
          </div>

          {/* Right Telemetry Summary Box */}
          <div className="lg:col-span-4 bg-[var(--bg-bench)] text-slate-100 p-6 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] min-w-0">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-mono text-slate-300">Lab Progress Telemetry</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[var(--bg-bench-panel)] border border-[var(--border-bench)] rounded-md p-3.5 min-w-0">
                <div className="text-xs text-slate-400">Curriculum</div>
                <div className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#42d7f5]">
                  {pct}%
                </div>
                <div className="text-xs font-mono text-slate-400 mt-0.5">
                  {completedCount}/{totalLessons} lessons
                </div>
              </div>
              <div className="bg-[var(--bg-bench-panel)] border border-[var(--border-bench)] rounded-md p-3.5 min-w-0">
                <div className="text-xs text-slate-400">Practicals</div>
                <div className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#42d7f5]">
                  {progress.completedExperiments.length}/{PRACTICAL_EXPERIMENTS.length}
                </div>
                <div className="text-xs font-mono text-slate-400 mt-0.5">lab logs saved</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Assessment Best Avg</span>
                <span className="text-slate-200">
                  {bestQuizAvg !== null ? `${bestQuizAvg}%` : 'Not attempted'}
                </span>
              </div>
              <div className="h-2 bg-slate-800 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-[#42d7f5] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access to Practical Laboratory & Core Workspaces */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="lab-section-title">Engineering Workspaces</h2>
          <span className="text-xs font-mono text-[var(--text-muted)]">5 active instruments</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5 xl:gap-6">
          {[
            {
              page: 'lab' as PageId,
              code: 'INST-01',
              title: 'Visual BJT Lab',
              desc: 'Live NPN/PNP electron and hole carrier flow with junction depletion widths.',
              icon: Cpu,
              accent: 'text-[#42d7f5]',
            },
            {
              page: 'regions' as PageId,
              code: 'INST-02',
              title: 'Operating Regions',
              desc: 'Interactive transitions across Cut-off, Active, Saturation, and Reverse Active.',
              icon: Sliders,
              accent: 'text-emerald-600 dark:text-emerald-400',
            },
            {
              page: 'graphs' as PageId,
              code: 'INST-03',
              title: 'Graph Analyzer',
              desc: 'Input and output curve families, Q-point tracking, and live DC load line.',
              icon: LineChart,
              accent: 'text-[#5a92ff] dark:text-[#42d7f5]',
            },
            {
              page: 'circuits' as PageId,
              code: 'INST-04',
              title: 'Circuit Bench',
              desc: 'Wire switches, CE amplifiers, LED drivers, and inspect multimeter nodes.',
              icon: CircuitBoard,
              accent: 'text-amber-600 dark:text-amber-400',
            },
            {
              page: 'practicals' as PageId,
              code: 'INST-05',
              title: 'ECE Practicals',
              desc: 'Structured lab manual, observation logging, plots, and viva preparation.',
              icon: FlaskConical,
              accent: 'text-[#42d7f5]',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.page}
                onClick={() => onNavigate(tool.page)}
                className="text-left lab-card hover:border-[var(--border-strong)] p-6 sm:p-7 transition-colors group cursor-pointer flex flex-col justify-between gap-5"
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[var(--text-muted)]">{tool.code}</span>
                    <Icon className={`w-4 h-4 shrink-0 ${tool.accent}`} />
                  </div>
                  <h3 className="lab-card-title group-hover:text-[#42d7f5] transition-colors">
                    {tool.title}
                  </h3>
                  <p className="lab-desc leading-relaxed">{tool.desc}</p>
                </div>
                <div className="pt-4 mt-1 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-medium text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                  <span>Open bench</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Grid: BJT Learning Roadmap + Recently Explored & Recommended Experiments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* BJT Learning Roadmap (8 cols) */}
        <section className="lg:col-span-8 lab-card min-w-0">
          <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-[#42d7f5] shrink-0" />
              <h2 className="lab-section-title">BJT Learning Roadmap</h2>
            </div>
            <button
              onClick={() => onNavigate('learn')}
              className="text-xs font-medium text-[#5a92ff] dark:text-[#42d7f5] hover:underline cursor-pointer"
            >
              Open full curriculum →
            </button>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {LEARNING_MODULES.map((mod) => {
              const modDone = mod.lessons.filter((l) =>
                progress.completedLessons.includes(l.id)
              ).length;
              const modPct = Math.round((modDone / mod.lessons.length) * 100);

              return (
                <div
                  key={mod.id}
                  className="p-6 sm:p-7 hover:bg-[var(--bg-surface-alt)]/40 transition-colors space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-md bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center font-mono text-xs font-semibold text-[var(--text-primary)] shrink-0">
                        0{mod.number}
                      </div>
                      <div className="min-w-0 space-y-1.5">
                        <h3 className="lab-card-title">{mod.title}</h3>
                        <p className="lab-desc leading-relaxed">{mod.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <div className="text-sm font-mono font-semibold text-[var(--text-primary)]">
                          {modDone}/{mod.lessons.length}
                        </div>
                        <div className="text-xs font-mono text-[var(--text-muted)]">
                          {modPct}% done
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          onNavigate('learn', {
                            moduleId: mod.id,
                            lessonId: mod.lessons[0].id,
                          })
                        }
                        className="px-3 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[#42d7f5] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                      >
                        Study
                      </button>
                    </div>
                  </div>

                  {/* Lesson Pills */}
                  <div className="sm:pl-12 flex flex-wrap gap-2">
                    {mod.lessons.map((lesson) => {
                      const done = progress.completedLessons.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          onClick={() =>
                            onNavigate('learn', {
                              moduleId: mod.id,
                              lessonId: lesson.id,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer text-left whitespace-normal ${
                            done
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-400'
                              : 'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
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

        {/* Right Column: Recommended Experiments & Recently Explored */}
        <div className="lg:col-span-4 space-y-8 min-w-0">
          {/* Recommended Experiments */}
          <section className="lab-card">
            <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <FlaskConical className="w-4 h-4 text-[#5a92ff] dark:text-[#42d7f5] shrink-0" />
                <h2 className="lab-card-title">Recommended Experiments</h2>
              </div>
              <button
                onClick={() => onNavigate('practicals')}
                className="text-xs font-medium text-[#42d7f5] hover:underline cursor-pointer shrink-0"
              >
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
                    className="w-full text-left p-5 hover:bg-[var(--bg-surface-alt)]/50 transition-colors flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-[#42d7f5] font-semibold">
                          {exp.number}
                        </span>
                        {isDone && (
                          <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                            Logged
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {exp.title}
                      </div>
                      <p className="lab-desc leading-relaxed">{exp.objective}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1" />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Recently Explored Concepts */}
          <section className="lab-card">
            <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Gauge className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                <h2 className="lab-card-title">Recently Explored</h2>
              </div>
              <button
                onClick={() => onNavigate('quiz')}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[#42d7f5] cursor-pointer shrink-0"
              >
                Take quiz →
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {progress.recentConcepts.map((item) => (
                <button
                  key={item.id}
                  onClick={() =>
                    onNavigate(item.page, {
                      moduleId: item.moduleId,
                      lessonId: item.lessonId,
                    })
                  }
                  className="w-full text-left px-6 py-4 hover:bg-[var(--bg-surface-alt)]/50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      {item.title}
                    </div>
                    <div className="text-xs font-mono text-[var(--text-muted)] capitalize">
                      {item.page}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
