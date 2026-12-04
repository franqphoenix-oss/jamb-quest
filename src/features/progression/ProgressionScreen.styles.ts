import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  topBar: {
    minHeight: 58,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  backButton: {
    width: 34,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    color: "#FFFFFF",
    fontSize: 29,
    lineHeight: 34,
  },
  topTitle: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  trophy: {
    fontSize: 23,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 30,
  },
  subjectCard: {
    borderWidth: 1,
    borderRadius: 19,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginBottom: 21,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  subjectName: {
    fontSize: 16,
    fontWeight: "800",
  },
  subjectDescription: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 12,
  },
  weekGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  weekTile: {
    width: "23%",
    minHeight: 91,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    paddingHorizontal: 3,
  },
  weekNumber: {
    fontSize: 13,
    fontWeight: "800",
    marginTop: 5,
  },
  weekLabel: {
    fontSize: 9,
    marginTop: 3,
    fontWeight: "600",
  },
  unlockCard: {
    marginTop: 19,
    borderRadius: 15,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
  },
  unlockIcon: {
    fontSize: 22,
  },
  unlockText: {
    flex: 1,
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 17,
  },
  unlockArrow: {
    fontSize: 19,
  },
});
