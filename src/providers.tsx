import type { ReactNode } from 'react';
import { ThemeProvider } from './contexts/theme';

interface ProvidersProps {
    children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
    return (
        <ThemeProvider defaultTheme="system" storageKey="theme">
            {children}
        </ThemeProvider>
    );
}