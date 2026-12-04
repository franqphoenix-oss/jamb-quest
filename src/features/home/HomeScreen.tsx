import { ScrollView, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useTheme';
import { useProgress } from '@/hooks/useProgress';
import { TOTAL_WEEKS } from '@/data/subjects';
import { AppHeader } from '@/components/layout/AppHeader';
import { styles } from './HomeScreen.styles';

const subjects = [
  { id: 'mathematics', name: 'Mathematics', icon: '▦', color: '#2563EB' },
  { id: 'physics', name: 'Physics', icon: '⚛', color: '#059669' },
  { id: 'chemistry', name: 'Chemistry', icon: '⚗', color: '#EA8A28' },
  { id: 'english', name: 'Use of English', icon: '▤', color: '#9333EA' },
] as const;

export default function HomeScreen() {
  const { theme } = useTheme();
  const { getSubjectStats, isReady } = useProgress();

  const subjectProgress = isReady
    ? subjects.map((subject) => ({
        subjectId: subject.id,
        ...getSubjectStats(subject.id),
      }))
    : [];
  const completedWeeks = subjectProgress.reduce(
    (total, item) => total + item.completedWeeks,
    0,
  );
  const totalWeeks = TOTAL_WEEKS * subjects.length;
  const progress = completedWeeks / totalWeeks;

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <AppHeader />

        <Text style={[styles.greeting, { color: theme.colors.text }]}>
          Hello, Future Scholar! 👋
        </Text>
        <Text
          style={[styles.subtitle, { color: theme.colors.textSecondary }]}
        >
          Your 280+ journey starts here
        </Text>

        <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.heroIcon}>🎯</Text>
          <Text style={styles.heroTitle}>
            Your 280+ journey starts here
          </Text>
          <Text style={styles.heroText}>Study smart. Score high.</Text>
          <Pressable
            accessibilityRole="button"
            style={styles.heroButton}
            onPress={() => router.push('/(tabs)/subjects')}
          >
            <Text style={styles.heroButtonText}>Start Learning  →</Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.progressCard,
            {
              backgroundColor: theme.colors.surfaceSubtle,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.progressHeader}>
            <Text style={styles.progressIcon}>🏆</Text>
            <View>
              <Text style={[styles.progressTitle, { color: theme.colors.text }]}>
                Your Progress
              </Text>
              <Text
                style={[
                  styles.progressValue,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {completedWeeks} / {totalWeeks} weeks completed
              </Text>
            </View>
          </View>
          <View
            style={[styles.track, { backgroundColor: theme.colors.border }]}
          >
            <View
              style={[
                styles.fill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: theme.colors.success,
                },
              ]}
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Your Subjects
        </Text>

        <View style={styles.subjectGrid}>
          {subjects.map((subject) => {
            const completedSubjectWeeks =
              subjectProgress.find(
                (item) => item.subjectId === subject.id,
              )?.completedWeeks ?? 0;

            return (
              <Pressable
                key={subject.id}
                accessibilityRole="button"
                onPress={() => router.push('/(tabs)/subjects')}
                style={[
                  styles.subjectCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text style={[styles.subjectIcon, { color: subject.color }]}>
                  {subject.icon}
                </Text>
                <Text style={[styles.subjectName, { color: theme.colors.text }]}>
                  {subject.name}
                </Text>
                <Text
                  style={[
                    styles.subjectProgress,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {completedSubjectWeeks} / {TOTAL_WEEKS} weeks
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
