import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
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
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  sectionCard: {
    borderRadius: 17,
    borderWidth: 1,
    padding: 16,
    marginBottom: 22,
  },
  themeDescription: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 15,
  },
  themeOptions: {
    flexDirection: "row",
    gap: 9,
  },
  themeOption: {
    flex: 1,
    minHeight: 75,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    gap: 6,
  },
  themeIcon: {
    fontSize: 19,
  },
  themeLabel: {
    fontSize: 11,
    fontWeight: "700",
  },
  settingRow: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  settingIconText: {
    fontSize: 19,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 13,
    fontWeight: "800",
  },
  settingDescription: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  arrow: {
    fontSize: 22,
    fontWeight: "500",
  },
});
