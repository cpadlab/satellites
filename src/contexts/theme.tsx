import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
    theme: Theme;
    resolvedTheme: ResolvedTheme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

interface ThemeProviderProps {
    children: ReactNode;
    defaultTheme?: Theme;
    storageKey?: string;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const MEDIA_QUERY = '(prefers-color-scheme: dark)';

function getSystemTheme(): ResolvedTheme {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia(MEDIA_QUERY).matches ? 'dark' : 'light';
}

function getStoredTheme(storageKey: string, fallback: Theme): Theme {
    
    if (typeof window === 'undefined') return fallback;
    
    try {
        const stored = window.localStorage.getItem(storageKey);
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
        return stored;
    }
    } catch {}
    
    return fallback;

}

export function ThemeProvider({ children, defaultTheme = 'system', storageKey = 'theme' }: ThemeProviderProps) {

    const [theme, setThemeState] = useState<Theme>(() =>
        getStoredTheme(storageKey, defaultTheme)
    );

    const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);

    const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme;

    useEffect(() => {
        
        const mediaQuery = window.matchMedia(MEDIA_QUERY);

        const handleChange = (event: MediaQueryListEvent) => {
            setSystemTheme(event.matches ? 'dark' : 'light');
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);

    }, []);

    useEffect(() => {
        
        const root = window.document.documentElement;
        
        root.classList.remove('light', 'dark');
        root.classList.add(resolvedTheme);
        root.style.colorScheme = resolvedTheme;

    }, [resolvedTheme]);

    const setTheme = useCallback(
        (nextTheme: Theme) => {
            setThemeState(nextTheme);
            try {
                window.localStorage.setItem(storageKey, nextTheme);
            } catch {}
        }, [storageKey]
    );

    const toggleTheme = useCallback(() => {
        setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    }, [resolvedTheme, setTheme]);

    const value = useMemo<ThemeContextValue>(
        () => ({
            theme,
            resolvedTheme,
            setTheme,
            toggleTheme,
        }),
        [theme, resolvedTheme, setTheme, toggleTheme]
    );

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextValue {
  
    const context = useContext(ThemeContext);
  
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
  
    return context;

}