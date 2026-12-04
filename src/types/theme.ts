export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSubtle: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  success: string;
  warning: string;
  danger: string;
  purple: string;
}

export interface ThemeTokens {
  colors: ThemeColors;
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    pill: number;
  };
  typography: {
    sizes: {
      caption: number;
      body: number;
      subtitle: number;
      title: number;
      heading: number;
    };
    lineHeights: {
      body: number;
      heading: number;
    };
  };
}

export interface ThemeContextValue {
  mode: ThemeMode;
  colorScheme: ColorScheme;
  theme: ThemeTokens;
  isReady: boolean;
  error: Error | null;
  setMode: (mode: ThemeMode) => Promise<void>;
}
