import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  back: {
    fontSize: 34,
    fontWeight: "500",
  },
  headerText: {
    flex: 1,
  },
  heading: {
    fontSize: 23,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 3,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 15,
    marginBottom: 5,
  },
  empty: {
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    padding: 25,
  },
  emptyIcon: {
    fontSize: 30,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  emptyDescription: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 5,
  },
  notificationCard: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 15,
    gap: 7,
  },
  notificationTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  category: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notificationTitle: {
    fontSize: 13,
    fontWeight: "800",
  },
  notificationBody: {
    fontSize: 12,
    lineHeight: 18,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 3,
  },
  noUpcoming: {
    fontSize: 12,
    marginVertical: 8,
  },
  upcomingCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  upcomingIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#E8F0FF",
    alignItems: "center",
    justifyContent: "center",
  },
  settingsLink: {
    padding: 15,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 15,
  },
});
