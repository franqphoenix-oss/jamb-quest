import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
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
  },
  quizCard: {
    marginTop: 22,
    borderRadius: 19,
    borderWidth: 1,
    padding: 17,
  },
  quizTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quizLabel: {
    fontSize: 12,
    fontWeight: "800",
  },
  counter: {
    fontSize: 11,
    fontWeight: "700",
  },
  progressTrack: {
    height: 7,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 14,
    marginBottom: 23,
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  question: {
    fontSize: 19,
    fontWeight: "800",
    lineHeight: 28,
    marginBottom: 19,
  },
  option: {
    minHeight: 55,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 13,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  optionLetter: {
    width: 29,
    height: 29,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  optionLetterText: {
    fontSize: 12,
    fontWeight: "800",
  },
  optionText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  feedback: {
    borderRadius: 13,
    padding: 13,
    marginTop: 7,
    marginBottom: 15,
  },
  feedbackTitle: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 5,
  },
  feedbackText: {
    fontSize: 12,
    lineHeight: 19,
  },
  primaryButton: {
    minHeight: 51,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  primaryButtonText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  resultCard: {
    marginTop: 24,
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
  },
  resultIcon: {
    fontSize: 43,
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },
  resultScore: {
    fontSize: 39,
    fontWeight: "900",
    marginTop: 17,
  },
  resultDescription: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
  },
});
