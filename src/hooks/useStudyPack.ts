import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";

import { getActiveStudyPack } from "@/content/services/studyPackService";
import type { StudyPack } from "@/content/types/studyPack";
import type { SubjectId } from "@/types/subject";

export function useStudyPack(
  subjectId: SubjectId | null,
  weekNumber: number,
) {
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const refresh = useCallback(() => {
    setRefreshVersion((previous) => previous + 1);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    setPack(null);

    if (subjectId === null) {
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    void getActiveStudyPack(subjectId, weekNumber)
      .then((loadedPack) => {
        if (active) {
          setPack(loadedPack);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError
              : new Error(String(loadError)),
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [subjectId, weekNumber, refreshVersion]);

  return { pack, isLoading, error, refresh };
}
