import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  card: {
    borderRadius: 17,
    borderWidth: 1,
    padding: 16,
    marginBottom: 22,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#E8F0FF",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: 20,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "800",
  },
  description: {
    fontSize: 11,
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginVertical: 15,
  },
  timeLabel: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 12,
  },
  timeControls: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 9,
  },
  timeUnit: {
    alignItems: "center",
    gap: 7,
  },
  unitLabel: {
    fontSize: 10,
    fontWeight: "600",
  },
  adjustment: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  adjustButton: {
    width: 30,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  timeValue: {
    fontSize: 19,
    fontWeight: "800",
    minWidth: 25,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  separator: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 5,
  },
  period: {
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 8,
  },
  footer: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 14,
  },
});
