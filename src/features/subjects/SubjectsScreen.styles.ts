import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
  heading: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 5,
    marginBottom: 20,
  },
  list: {
    gap: 13,
  },
  card: {
    minHeight: 105,
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    borderWidth: 1,
    borderRadius: 18,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: "800",
  },
  description: {
    fontSize: 10,
    marginTop: 4,
  },
  progressTrack: {
    height: 6,
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 20,
  },
  progressCount: {
    fontSize: 11,
    fontWeight: "700",
    marginLeft: 9,
    minWidth: 34,
    textAlign: "right",
  },
  arrow: {
    fontSize: 22,
    marginLeft: 7,
  },
});
