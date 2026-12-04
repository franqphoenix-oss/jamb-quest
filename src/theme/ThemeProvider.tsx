import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { themes } from '@/theme/palette';
import type {
  ColorScheme,
  ThemeContextValue,
  ThemeMode,
} from '@/types/theme';

const THEME_MODE_STORAGE_KEY = '@jamb-quest/theme-mode';

export const ThemeContext = createContext<ThemeContextValue | null>(null);

function isThemeMode(value: string): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemColorScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const modeWasChanged = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function loadMode() {
      try {
        const storedMode = await AsyncStorage.getItem(THEME_MODE_STORAGE_KEY);
        if (!isMounted) return;

        if (storedMode !== null) {
          if (isThemeMode(storedMode)) {
            if (!modeWasChanged.current) setModeState(storedMode);
          } else {
            throw new Error('Stored theme mode is invalid.');
          }
        }
      } catch (cause) {
        if (!isMounted) return;
        const loadError = toError(cause);
        setError(loadError);
        console.error('Unable to load the saved theme mode.', loadError);
      } finally {
        if (isMounted) setIsReady(true);
      }
    }

    void loadMode();
    return () => {
      isMounted = false;
    };
  }, []);

  const setMode = useCallback(async (nextMode: ThemeMode) => {
    if (!isThemeMode(nextMode)) {
      throw new Error('Theme mode must be light, dark, or system.');
    }

    modeWasChanged.current = true;
    setModeState(nextMode);
    setError(null);

    try {
      await AsyncStorage.setItem(THEME_MODE_STORAGE_KEY, nextMode);
    } catch (cause) {
      const saveError = toError(cause);
      setError(saveError);
      console.error('Unable to save the selected theme mode.', saveError);
      throw saveError;
    }
  }, []);

  const colorScheme: ColorScheme =
    mode === 'system' ? systemColorScheme ?? 'light' : mode;
  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      colorScheme,
      theme: themes[colorScheme],
      isReady,
      error,
      setMode,
    }),
    [colorScheme, error, isReady, mode, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
