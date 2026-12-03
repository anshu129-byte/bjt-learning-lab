import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CircuitBoard,
  ClipboardCheck,
  Cpu,
  FlaskConical,
  LayoutDashboard,
  LineChart,
  Menu,
  Moon,
  Sliders,
  Sun,
  X,
} from 'lucide-react';
import { BjtLabLogo } from './components/ui/BjtLabLogo';
import { PageId } from './types/bjt';
import { useLabProgress } from './hooks/useLabProgress';
import { DashboardPage } from './pages/DashboardPage';
import { LearnPage } from './pages/LearnPage';
import { VisualLabPage } from './pages/VisualLabPage';
import { OperatingRegionsPage } from './pages/OperatingRegionsPage';
import { LiveGraphsPage } from './pages/LiveGraphsPage';
import { CircuitBenchPage } from './pages/CircuitBenchPage';
import { PracticalModePage } from './pages/PracticalModePage';
import { QuizPage } from './pages/QuizPage';

const NAV_ITEMS: {
  id: PageId;
  label: string;
  code: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', code: 'HOME', icon: LayoutDashboard },
  { id: 'learn', label: 'Learn BJT', code: 'MODS', icon: BookOpen },
  { id: 'lab', label: 'Visual BJT Lab', code: 'LAB-1', icon: Cpu },
  { id: 'regions', label: 'Operating Regions', code: 'LAB-2', icon: Sliders },
  { id: 'graphs', label: 'Live Graphs', code: 'PLOT', icon: LineChart },
  { id: 'circuits', label: 'Circuit Bench', code: 'CIRC', icon: CircuitBoard },
  { id: 'practicals', label: 'Practical Mode', code: 'ECE', icon: FlaskConical },
  { id: 'quiz', label: 'Quiz & Assessment', code: 'EVAL', icon: ClipboardCheck },
];

export function App() {
  const [page, setPage] = useState<PageId>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedModuleId, setSelectedModuleId] = useState('mod-1');
  const [selectedLessonId, setSelectedLessonId] = useState('m1-what-is-transistor');
  const [selectedExpId, setSelectedExpId] = useState<string | undefined>(undefined);

  const {
    progress,
    toggleLessonComplete,
    recordConceptVisit,
    markExperimentComplete,
    recordQuizScore,
  } = useLabProgress();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleNavigate = (
    nextPage: PageId,
    opts?: { moduleId?: string; lessonId?: string; expId?: string }
  ) => {
    if (opts?.moduleId) setSelectedModuleId(opts.moduleId);
    if (opts?.lessonId) setSelectedLessonId(opts.lessonId);
    if (opts?.expId) setSelectedExpId(opts.expId);
    setPage(nextPage);
    setMobileMenuOpen(false);

    if (nextPage === 'lab') {
      recordConceptVisit({
        id: 'lab-npn',
        title: 'NPN/PNP Carrier Transport Lab',
        page: 'lab',
      });
    } else if (nextPage === 'regions') {
      recordConceptVisit({
        id: 'regions-sim',
        title: 'Four-Region Operating Simulator',
        page: 'regions',
      });
    } else if (nextPage === 'graphs') {
      recordConceptVisit({
        id: 'graphs-lab',
        title: 'Characteristic Curves & DC Load Line',
        page: 'graphs',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Precision Instrument Header */}
      <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <button
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-3 cursor-pointer min-w-0"
          >
            <BjtLabLogo size={34} className="shrink-0" />
            <div className="text-left min-w-0">
              <div className="text-base font-bold tracking-tight leading-none flex items-center gap-2">
                <span>BJT LAB</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#42d7f5]/12 text-[#42d7f5] border border-[#42d7f5]/25">
                  WORKBENCH
                </span>
              </div>
              <div className="text-xs text-[var(--text-muted)] hidden sm:block mt-1">
                Semiconductor Simulation Environment
              </div>
            </div>
          </button>
        </div>

        {/* Center Technical Status Telemetry (Desktop) */}
        <div className="hidden xl:flex items-center gap-2.5 text-xs font-mono text-[var(--text-secondary)]">
          <span className="px-2.5 py-1 rounded bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
            Si-BJT · 300 K
          </span>
          <span className="px-2.5 py-1 rounded bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
            VBE(on) ≈ 0.70 V
          </span>
          <span className="px-2.5 py-1 rounded bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
            VCE(sat) ≈ 0.20 V
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setDarkMode((d) => !d)}
            aria-label="Toggle workbench lighting"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)] text-xs font-medium cursor-pointer transition-colors"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Light Bench</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#5a92ff]" />
                <span className="hidden sm:inline">Dark Bench</span>
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 flex relative min-w-0">
        {/* Left Navigation Rail (Desktop) */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          <nav className="space-y-1.5" aria-label="Primary navigation">
            <div className="px-3 py-1.5 text-xs font-medium text-[var(--text-muted)]">
              Instruments &amp; Modules
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#42d7f5]/12 text-[#42d7f5] border border-[#42d7f5]/35 font-semibold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)] hover:text-[var(--text-primary)] border border-transparent font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="whitespace-normal text-left leading-snug">{item.label}</span>
                  </span>
                  <span className="text-[11px] font-mono opacity-70 shrink-0">{item.code}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 p-3.5 rounded-md bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-1.5">
            <div className="text-xs font-medium text-[var(--text-primary)]">
              Educational Si-BJT Engine
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Interactive DC and carrier model built for ECE intuition and analytical circuit
              verification.
            </p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 z-40 top-16 bg-black/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="w-72 max-w-[85vw] h-full bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] p-4 space-y-1.5 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-3 py-1.5 text-xs font-medium text-[var(--text-muted)]">
                Instruments &amp; Modules
              </div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm cursor-pointer ${
                      active
                        ? 'bg-[#42d7f5]/12 text-[#42d7f5] border border-[#42d7f5]/35 font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)] font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    <span className="text-[11px] font-mono opacity-70 shrink-0">{item.code}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto w-full">
          {page === 'dashboard' && (
            <DashboardPage progress={progress} onNavigate={handleNavigate} />
          )}
          {page === 'learn' && (
            <LearnPage
              selectedModuleId={selectedModuleId}
              selectedLessonId={selectedLessonId}
              completedLessons={progress.completedLessons}
              onSelectLesson={(modId, lessonId) => {
                setSelectedModuleId(modId);
                setSelectedLessonId(lessonId);
              }}
              onToggleComplete={toggleLessonComplete}
              onRecordVisit={recordConceptVisit}
              onLaunchLab={() => handleNavigate('lab')}
              onNavigatePage={(nextPage) => handleNavigate(nextPage)}
            />
          )}
          {page === 'lab' && <VisualLabPage />}
          {page === 'regions' && <OperatingRegionsPage />}
          {page === 'graphs' && <LiveGraphsPage />}
          {page === 'circuits' && <CircuitBenchPage />}
          {page === 'practicals' && (
            <PracticalModePage
              initialExpId={selectedExpId}
              completedExperiments={progress.completedExperiments}
              onMarkComplete={markExperimentComplete}
            />
          )}
          {page === 'quiz' && (
            <QuizPage
              bestScores={progress.quizBestScore}
              onRecordScore={recordQuizScore}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
