import type { ReactNode } from 'react';
import { ThemeProvider } from './contexts/theme';
import { TooltipProvider } from './components/ui/tooltip';
import { LayersProvider } from './contexts/layers';
import { MapProvider } from './contexts/map';

interface ProvidersProps {
    children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
    return (
        <ThemeProvider defaultTheme="system" storageKey="theme">
            <TooltipProvider>
                <LayersProvider>
                    <MapProvider>
                        {children}
                    </MapProvider>
                </LayersProvider>
            </TooltipProvider>
        </ThemeProvider>
    );
}