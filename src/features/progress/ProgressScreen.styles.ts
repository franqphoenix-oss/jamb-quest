import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  heading: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 5,
    marginBottom: 22,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 11,
  },
  summaryCard: {
    width: "48%",
    minHeight: 125,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    justifyContent: "center",
  },
  summaryIcon: {
    fontSize: 21,
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "900",
  },
  summaryLabel: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 27,
    marginBottom: 13,
  },
  subjectCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    marginBottom: 12,
  },
  subjectHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: "800",
  },
  subjectCount: {
    fontSize: 11,
    fontWeight: "700",
  },
  track: {
    height: 8,
    borderRadius: 10,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 10,
  },
  subjectDetail: {
    fontSize: 10,
    marginTop: 10,
  },
});
