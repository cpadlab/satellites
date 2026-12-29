import type { ReactNode } from 'react';
import { ThemeProvider } from './contexts/theme';
import { TooltipProvider } from './components/ui/tooltip';
import { LayersProvider } from './contexts/layers';
import { MapProvider } from './contexts/map';
import { SatellitesProvider } from './contexts/satellites';
import { Toaster } from './components/ui/toast';
import { CookieBanner } from './components/cookies';

interface ProvidersProps {
    children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
    return (
        <ThemeProvider defaultTheme="system" storageKey="theme">
            <TooltipProvider>
                <LayersProvider>
                    <MapProvider>
                        <SatellitesProvider>
                            {children}
                        </SatellitesProvider>
                        <Toaster />
                        <CookieBanner />
                    </MapProvider>
                </LayersProvider>
            </TooltipProvider>
        </ThemeProvider>
    );
}