import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import {
  completeActiveLesson,
  getProgressSnapshot,
  getWeekStatusFromSnapshot,
  type ProgressSnapshot,
} from "@/database/repositories/progressRepository";
import { migrateLegacyProgress } from "@/database/migrations/migrateLegacyProgress";
import { registerBundledPacks } from "@/database/repositories/packRepository";
import { bundledPacks } from "@/content/registry/packRegistry";
import { createInitialProgress } from "@/data/progress";
import { submitQuiz, type SubmitQuizInput } from "@/quiz/quizService";
import type { QuizAttemptSummary } from "@/database/repositories/quizRepository";
import type {
  ProgressData,
  SubjectProgressStats,
} from "@/types/progress";
import type { SubjectId, WeekStatus } from "@/types/subject";

interface ProgressContextValue {
  progress: ProgressData;
  isReady: boolean;
  initializationError: Error | null;
  isLessonCompleted: (
    subjectId: SubjectId,
    lessonId: string,
    packId?: string,
    packVersion?: number,
  ) => boolean;
  recordLessonCompletion: (
    subjectId: SubjectId,
    lessonId: string,
  ) => Promise<void>;
  recordQuizSession: (
    input: SubmitQuizInput,
  ) => Promise<QuizAttemptSummary>;
  getCompletedWeeks: (subjectId: SubjectId) => number;
  getSubjectStats: (subjectId: SubjectId) => SubjectProgressStats;
  getWeekStatus: (subjectId: SubjectId, weekNumber: number) => WeekStatus;
  isWeekAvailable: (subjectId: SubjectId, weekNumber: number) => boolean;
  refresh: () => Promise<void>;
}

export const ProgressContext = createContext<ProgressContextValue | null>(null);

function createEmptySnapshot(): ProgressSnapshot {
  const progress = createInitialProgress();
  return {
    progress,
    stats: {
      mathematics: {
        completedWeeks: 0,
        currentWeek: 1,
        completedLessons: 0,
        passedQuizzes: 0,
        totalLessons: 0,
      },
      physics: {
        completedWeeks: 0,
        currentWeek: 1,
        completedLessons: 0,
        passedQuizzes: 0,
        totalLessons: 0,
      },
      chemistry: {
        completedWeeks: 0,
        currentWeek: 1,
        completedLessons: 0,
        passedQuizzes: 0,
        totalLessons: 0,
      },
      english: {
        completedWeeks: 0,
        currentWeek: 1,
        completedLessons: 0,
        passedQuizzes: 0,
        totalLessons: 0,
      },
    },
    completedLessonKeys: [],
    availableWeeks: {
      mathematics: [],
      physics: [],
      chemistry: [],
      english: [],
    },
  };
}

export function ProgressProvider({ children }: PropsWithChildren) {
  const [snapshot, setSnapshot] = useState<ProgressSnapshot>(
    createEmptySnapshot,
  );
  const [isReady, setIsReady] = useState(false);
  const [initializationError, setInitializationError] =
    useState<Error | null>(null);
  const snapshotRef = useRef(snapshot);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    async function initializeProgress() {
      try {
        await registerBundledPacks(bundledPacks);
        try {
          await migrateLegacyProgress();
        } catch (error) {
          console.error("Unable to migrate stored learning progress:", error);
          if (mounted.current) {
            setInitializationError(
              error instanceof Error ? error : new Error(String(error)),
            );
          }
        }

        const loadedSnapshot = await getProgressSnapshot();
        if (mounted.current) {
          snapshotRef.current = loadedSnapshot;
          setSnapshot(loadedSnapshot);
        }
      } catch (error) {
        console.error("Unable to initialize learning storage:", error);
        if (mounted.current) {
          setInitializationError(
            error instanceof Error ? error : new Error(String(error)),
          );
        }
      } finally {
        if (mounted.current) {
          setIsReady(true);
        }
      }
    }

    void initializeProgress();
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    const loadedSnapshot = await getProgressSnapshot();
    snapshotRef.current = loadedSnapshot;
    if (mounted.current) {
      setSnapshot(loadedSnapshot);
    }
  }, []);

  const runSerialized = useCallback(
    <T,>(operation: () => Promise<T>): Promise<T> => {
      if (!isReady) {
        return Promise.reject(new Error("Progress storage is not ready."));
      }
      const write = saveQueue.current.catch(() => undefined).then(async () => {
        const result = await operation();
        const loadedSnapshot = await getProgressSnapshot();
        snapshotRef.current = loadedSnapshot;
        if (mounted.current) {
          setSnapshot(loadedSnapshot);
        }
        return result;
      });
      saveQueue.current = write.then(
        () => undefined,
        () => undefined,
      );
      return write;
    },
    [isReady],
  );

  const isLessonCompleted = useCallback(
    (
      subjectId: SubjectId,
      lessonId: string,
      packId?: string,
      packVersion?: number,
    ) => {
      if (packId !== undefined && packVersion !== undefined) {
        return snapshot.completedLessonKeys.some(
          (key) =>
            key.subjectId === subjectId &&
            key.lessonId === lessonId &&
            key.packId === packId &&
            key.packVersion === packVersion,
        );
      }
      return snapshot.progress.subjects[subjectId].completedLessons.includes(
        lessonId,
      );
    },
    [snapshot],
  );

  const recordLessonCompletion = useCallback(
    (subjectId: SubjectId, lessonId: string) =>
      runSerialized(async () => {
        await completeActiveLesson(subjectId, lessonId);
      }),
    [runSerialized],
  );

  const recordQuizSession = useCallback(
    (input: SubmitQuizInput) =>
      runSerialized(() => submitQuiz(input)),
    [runSerialized],
  );

  const getCompletedWeeks = useCallback(
    (subjectId: SubjectId) => snapshot.stats[subjectId].completedWeeks,
    [snapshot],
  );

  const getSubjectStats = useCallback(
    (subjectId: SubjectId) => snapshot.stats[subjectId],
    [snapshot],
  );

  const getWeekStatus = useCallback(
    (subjectId: SubjectId, weekNumber: number) =>
      getWeekStatusFromSnapshot(snapshot, subjectId, weekNumber),
    [snapshot],
  );

  const isWeekAvailable = useCallback(
    (subjectId: SubjectId, weekNumber: number) =>
      snapshot.availableWeeks[subjectId].includes(weekNumber),
    [snapshot],
  );

  const value = useMemo(
    () => ({
      progress: snapshot.progress,
      isReady,
      initializationError,
      isLessonCompleted,
      recordLessonCompletion,
      recordQuizSession,
      getCompletedWeeks,
      getSubjectStats,
      getWeekStatus,
      isWeekAvailable,
      refresh,
    }),
    [
      snapshot,
      isReady,
      initializationError,
      isLessonCompleted,
      recordLessonCompletion,
      recordQuizSession,
      getCompletedWeeks,
      getSubjectStats,
      getWeekStatus,
      isWeekAvailable,
      refresh,
    ],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}
