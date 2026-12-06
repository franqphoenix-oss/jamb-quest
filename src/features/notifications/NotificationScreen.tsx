import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/hooks/useTheme";

import {
  clearNotificationInbox,
  getNotificationInbox,
  getUpcomingNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "./notificationInboxService";

import type {
  NotificationInboxItem,
  UpcomingNotification,
} from "./notificationInbox.types";

import { styles } from "./NotificationScreen.styles";

function formatTime(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  return `${formattedHour}:${String(minute).padStart(2, "0")} ${period}`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NotificationScreen() {
  const { theme } = useTheme();

  const [items, setItems] = useState<NotificationInboxItem[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const unreadCount = items.filter((item) => !item.isRead).length;

  const loadNotifications = useCallback(async () => {
    try {
      const [history, scheduled] = await Promise.all([
        getNotificationInbox(),
        getUpcomingNotifications(),
      ]);

      setItems(history);
      setUpcoming(scheduled);
    } catch (error) {
      console.error("Unable to load notifications:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadNotifications();
    }, [loadNotifications]),
  );

  const handleMarkRead = async (id: string) => {
    await markNotificationAsRead(id);
    await loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead();
    await loadNotifications();
  };

  const handleClearInbox = () => {
    Alert.alert(
      "Clear notification history?",
      "This will remove all saved notifications from your notification centre.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            void clearNotificationInbox()
              .then(loadNotifications)
              .catch((error) => {
                Alert.alert(
                  "Unable to clear history",
                  error instanceof Error ? error.message : "Please try again.",
                );
              });
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.back, { color: theme.colors.primary }]}>‹</Text>
        </Pressable>

        <View style={styles.headerText}>
          <Text style={[styles.heading, { color: theme.colors.text }]}>
            Notifications
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            Your study updates and reminders
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Recent activity
          </Text>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            {unreadCount > 0 && (
              <Pressable onPress={() => void handleMarkAllRead()}>
                <Text style={{ color: theme.colors.primary, fontSize: 12 }}>
                  Mark all read
                </Text>
              </Pressable>
            )}

            {items.length > 0 && (
              <Pressable onPress={handleClearInbox}>
                <Text style={{ color: "#DC2626", fontSize: 12 }}>Clear</Text>
              </Pressable>
            )}
          </View>
        </View>

        {isLoading ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : items.length === 0 ? (
          <View
            style={[
              styles.empty,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              You're all caught up
            </Text>
            <Text
              style={[
                styles.emptyDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              Your study notifications will appear here.
            </Text>
          </View>
        ) : (
          items.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => void handleMarkRead(item.id)}
              style={[
                styles.notificationCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.notificationTop}>
                <Text
                  style={[styles.category, { color: theme.colors.primary }]}
                >
                  {item.category.toUpperCase()}
                </Text>

                {!item.isRead && (
                  <View
                    style={[
                      styles.unreadDot,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  />
                )}
              </View>

              <Text
                style={[styles.notificationTitle, { color: theme.colors.text }]}
              >
                {item.title}
              </Text>

              <Text
                style={[
                  styles.notificationBody,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {item.body}
              </Text>

              <Text
                style={[
                  styles.timestamp,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {formatDate(item.receivedAt)}
              </Text>
            </Pressable>
          ))
        )}

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Upcoming reminders
        </Text>

        {upcoming.length === 0 ? (
          <Text
            style={[styles.noUpcoming, { color: theme.colors.textSecondary }]}
          >
            No reminders are currently scheduled.
          </Text>
        ) : (
          upcoming.map((item) => (
            <View
              key={item.id}
              style={[
                styles.upcomingCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.upcomingIcon}>
                <Text>⏰</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.notificationTitle,
                    { color: theme.colors.text },
                  ]}
                >
                  {item.title}
                </Text>

                <Text
                  style={[
                    styles.notificationBody,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Every day · {formatTime(item.hour, item.minute)}
                </Text>
              </View>
            </View>
          ))
        )}

        <Pressable
          onPress={() => router.push("/(tabs)/settings")}
          style={[
            styles.settingsLink,
            { backgroundColor: theme.colors.primarySoft },
          ]}
        >
          <Text
            style={{ color: theme.colors.primaryStrong, fontWeight: "700" }}
          >
            Manage notification settings →
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
