import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    minHeight: 54,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
  },
  headerBack: {
    fontSize: 27,
    width: 28,
  },
  headerTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "800",
  },
  bookmark: {
    fontSize: 23,
    paddingHorizontal: 5,
  },
  headerProgress: {
    fontSize: 12,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  content: {
    padding: 19,
    paddingBottom: 32,
  },
  lessonTitle: {
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 18,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
  },
  objectiveCard: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  objectiveIcon: {
    fontSize: 25,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 9,
  },
  objectiveText: {
    fontSize: 13,
    lineHeight: 21,
  },
  conceptText: {
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 7,
  },
  exampleCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
  },
  exampleHeading: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 12,
  },
  exampleQuestion: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 23,
    marginBottom: 12,
  },
  solutionLabel: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 7,
  },
  solutionText: {
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 5,
  },
  answer: {
    fontSize: 14,
    fontWeight: "800",
    marginTop: 8,
  },
  lessonCount: {
    fontSize: 11,
    textAlign: "center",
    marginBottom: 13,
  },
  navigation: {
    flexDirection: "row",
    gap: 10,
  },
  navButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  navText: {
    fontSize: 12,
    fontWeight: "800",
  },
  emptyCard: {
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    marginTop: 15,
  },
  emptyIcon: {
    fontSize: 35,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
  },
});
