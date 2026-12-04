import { useLocalSearchParams } from "expo-router";

import ProgressionScreen from "@/features/progression/ProgressionScreen";

export default function SubjectProgressionRoute() {
  const { subjectId } = useLocalSearchParams<{
    subjectId: string;
  }>();

  return <ProgressionScreen subjectId={subjectId} />;
}
