import { useEffect, useState } from "react";
import {
  DeviceEventEmitter,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { useTheme } from "@/hooks/useTheme";

import {
  getUnreadNotificationCount,
  NOTIFICATION_INBOX_UPDATED_EVENT,
} from "@/features/notifications/notificationInboxService";

export function AppHeader() {
  const { theme } = useTheme();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    const refreshUnreadCount = async () => {
      try {
        const count = await getUnreadNotificationCount();
        if (mounted) setUnreadCount(count);
      } catch (error) {
        console.error("Unable to update notification badge:", error);
      }
    };

    void refreshUnreadCount();

    const subscription = DeviceEventEmitter.addListener(
      NOTIFICATION_INBOX_UPDATED_EVENT,
      refreshUnreadCount,
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <Image
          source={require("../../../assets/dashboard-logo.png")}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="JAMB Quest academic cap"
        />
        <Text style={[styles.name, { color: theme.colors.text }]}>
          jamb quest
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Manage study packs"
          onPress={() => router.push("/study-packs")}
          hitSlop={10}
          style={styles.notification}
        >
          <Text style={{ fontSize: 20 }}>📦</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          onPress={() => router.push("/notifications")}
          hitSlop={10}
          style={styles.notification}
        >
          <View style={styles.bellContainer}>
            <Text style={{ fontSize: 21 }}>🔔</Text>
            {unreadCount > 0 && (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: theme.colors.primary },
                ]}
              >
                <Text style={styles.badgeText}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: {
    width: 32,
    height: 32,
  },
  name: { fontSize: 19, fontWeight: "800", letterSpacing: -0.5 },
  notification: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  bellContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -7,
    right: -10,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
});
