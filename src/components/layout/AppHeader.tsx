import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useTheme';

export function AppHeader() {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <Text style={styles.logo}>🎓</Text>
        <Text style={[styles.name, { color: theme.colors.text }]}>
          jamb quest
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Manage study packs"
          onPress={() => router.push('/study-packs')}
          hitSlop={10}
          style={styles.notification}
        >
          <Text style={{ fontSize: 20 }}>📦</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={() =>
            Alert.alert(
              'Notifications',
              'Study reminders will be available in a later checkpoint.',
            )
          }
          hitSlop={10}
          style={styles.notification}
        >
          <Text style={{ fontSize: 21 }}>🔔</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    fontSize: 25,
  },
  name: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  notification: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
});
