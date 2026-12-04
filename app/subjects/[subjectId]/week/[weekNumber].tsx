import { useLocalSearchParams } from "expo-router";

import LessonReaderScreen from "@/features/lesson/LessonReaderScreen";

export default function WeekLessonRoute() {
  const { subjectId, weekNumber } = useLocalSearchParams<{
    subjectId: string;
    weekNumber: string;
  }>();

  const parsedWeek = Number(weekNumber);

  return (
    <LessonReaderScreen
      subjectId={subjectId}
      weekNumber={Number.isInteger(parsedWeek) ? parsedWeek : 0}
    />
  );
}
