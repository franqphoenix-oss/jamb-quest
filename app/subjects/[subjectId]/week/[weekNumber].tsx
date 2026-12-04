import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";

import { getSubjectById } from "@/data/subjects";
import { useTheme } from "@/hooks/useTheme";

export default function WeekPreviewRoute() {
  const { subjectId, weekNumber } = useLocalSearchParams<{
    subjectId: string;
    weekNumber: string;
  }>();

  const { theme } = useTheme();
  const subject = getSubjectById(subjectId);

  if (!subject) {
    return null;
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        padding: 22,
      }}
    >
      <Pressable onPress={() => router.back()} style={{ marginBottom: 28 }}>
        <Text
          style={{
            color: theme.colors.primary,
            fontSize: 16,
            fontWeight: "700",
          }}
        >
          ‹ Back to {subject.name}
        </Text>
      </Pressable>

      <View
        style={{
          padding: 22,
          borderRadius: 20,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: 1,
        }}
      >
        <Text
          style={{
            color: theme.colors.text,
            fontSize: 22,
            fontWeight: "800",
          }}
        >
          Week {weekNumber} · {subject.name}
        </Text>

        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: 14,
            lineHeight: 22,
            marginTop: 12,
          }}
        >
          Your learning materials and lessons for this week will be available in
          CP-03.
        </Text>
      </View>
    </SafeAreaView>
  );
}
