import type { ColorScheme, ThemeTokens } from '@/types/theme';

const sharedTokens = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 20,
    pill: 999,
  },
  typography: {
    sizes: {
      caption: 12,
      body: 14,
      subtitle: 16,
      title: 20,
      heading: 28,
    },
    lineHeights: {
      body: 20,
      heading: 34,
    },
  },
} as const;

export const themes: Record<ColorScheme, ThemeTokens> = {
  light: {
    ...sharedTokens,
    colors: {
      background: '#F4F7FF',
      surface: '#FFFFFF',
      surfaceSubtle: '#EAF0FF',
      text: '#10213F',
      textSecondary: '#5B6B84',
      border: '#DCE5F5',
      primary: '#2563EB',
      primaryStrong: '#0B5ED7',
      primarySoft: '#DCE9FF',
      success: '#16A36A',
      warning: '#F59E0B',
      danger: '#DC2626',
      purple: '#8B5CF6',
    },
  },
  dark: {
    ...sharedTokens,
    colors: {
      background: '#0B1220',
      surface: '#131E32',
      surfaceSubtle: '#1B2A43',
      text: '#EDF3FF',
      textSecondary: '#A8B6CC',
      border: '#293A55',
      primary: '#5B8CFF',
      primaryStrong: '#7AA5FF',
      primarySoft: '#223A67',
      success: '#35C98A',
      warning: '#FDB44B',
      danger: '#FF7777',
      purple: '#B69AFF',
    },
  },
};
