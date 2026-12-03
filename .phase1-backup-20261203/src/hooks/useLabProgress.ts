import { useState, useEffect, useCallback } from 'react';
import { PageId } from '../types/bjt';

export interface RecentConcept {
  id: string;
  title: string;
  page: PageId;
  moduleId?: string;
  lessonId?: string;
  timestamp: number;
}

export interface LabProgressState {
  completedLessons: string[];
  completedExperiments: string[];
  quizBestScore: Record<string, number>;
  recentConcepts: RecentConcept[];
  lastLesson?: { moduleId: string; lessonId: string; title: string };
}

const STORAGE_KEY = 'bjt_lab_progress_v1';

const DEFAULT_PROGRESS: LabProgressState = {
  completedLessons: [],
  completedExperiments: [],
  quizBestScore: {},
  recentConcepts: [
    {
      id: 'm1-what-is-transistor',
      title: 'What is a Transistor?',
      page: 'learn',
      moduleId: 'mod-1',
      lessonId: 'm1-what-is-transistor',
      timestamp: Date.now() - 3600_000,
    },
    {
      id: 'lab-npn',
      title: 'NPN/PNP Carrier Transport Lab',
      page: 'lab',
      timestamp: Date.now() - 1800_000,
    },
  ],
  lastLesson: {
    moduleId: 'mod-1',
    lessonId: 'm1-what-is-transistor',
    title: 'What is a Transistor?',
  },
};

export function useLabProgress() {
  const [progress, setProgress] = useState<LabProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const markLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const recordConceptVisit = useCallback((concept: Omit<RecentConcept, 'timestamp'>) => {
    setProgress((prev) => {
      const filtered = prev.recentConcepts.filter((c) => c.id !== concept.id);
      const nextRecent = [{ ...concept, timestamp: Date.now() }, ...filtered].slice(0, 6);
      return {
        ...prev,
        recentConcepts: nextRecent,
        lastLesson:
          concept.moduleId && concept.lessonId
            ? {
                moduleId: concept.moduleId,
                lessonId: concept.lessonId,
                title: concept.title,
              }
            : prev.lastLesson,
      };
    });
  }, []);

  const markExperimentComplete = useCallback((expId: string) => {
    setProgress((prev) => {
      if (prev.completedExperiments.includes(expId)) return prev;
      return {
        ...prev,
        completedExperiments: [...prev.completedExperiments, expId],
      };
    });
  }, []);

  const recordQuizScore = useCallback((difficulty: string, pct: number) => {
    setProgress((prev) => ({
      ...prev,
      quizBestScore: {
        ...prev.quizBestScore,
        [difficulty]: Math.max(prev.quizBestScore[difficulty] ?? 0, pct),
      },
    }));
  }, []);

  return {
    progress,
    toggleLessonComplete,
    markLessonComplete,
    recordConceptVisit,
    markExperimentComplete,
    recordQuizScore,
  };
}
