import type { ReactNode } from 'react';
import { ThemeProvider } from './contexts/theme';
import { TooltipProvider } from './components/ui/tooltip';

interface ProvidersProps {
    children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
    return (
        <ThemeProvider defaultTheme="system" storageKey="theme">
            <TooltipProvider>
                {children}
            </TooltipProvider>
        </ThemeProvider>
    );
}