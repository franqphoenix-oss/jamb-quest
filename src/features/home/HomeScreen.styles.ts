import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 30,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
    marginBottom: 20,
  },
  hero: {
    borderRadius: 22,
    padding: 20,
    marginBottom: 14,
    overflow: 'hidden',
  },
  heroIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#FFFFFF',
    marginTop: 6,
  },
  heroButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 16,
  },
  heroButtonText: {
    color: '#174DBB',
    fontSize: 12,
    fontWeight: '800',
  },
  progressCard: {
    borderRadius: 17,
    padding: 16,
    marginBottom: 22,
    borderWidth: 1,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressIcon: {
    fontSize: 27,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  progressValue: {
    fontSize: 12,
    marginTop: 3,
  },
  track: {
    height: 8,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 13,
  },
  fill: {
    height: '100%',
    borderRadius: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  subjectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  subjectCard: {
    width: '48%',
    flexGrow: 1,
    minHeight: 112,
    borderRadius: 17,
    padding: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  subjectIcon: {
    fontSize: 25,
    marginBottom: 7,
  },
  subjectName: {
    fontSize: 13,
    fontWeight: '800',
  },
  subjectProgress: {
    fontSize: 11,
    marginTop: 4,
  },
});
