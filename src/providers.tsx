import type { ReactNode } from 'react';
import { ThemeProvider } from './contexts/theme';
import { TooltipProvider } from './components/ui/tooltip';
import { LayersProvider } from './contexts/layers';
import { MapProvider } from './contexts/map';
import { SatellitesProvider } from './contexts/satellites';
import { MarkersProvider } from './contexts/markers';
import { BasemapProvider } from './contexts/basemap';
import { TimeProvider } from './contexts/time';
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
                            <MarkersProvider>
                                <BasemapProvider>
                                    <TimeProvider>
                                        {children}
                                    </TimeProvider>
                                </BasemapProvider>
                            </MarkersProvider>
                        </SatellitesProvider>
                        <Toaster />
                        <CookieBanner />
                    </MapProvider>
                </LayersProvider>
            </TooltipProvider>
        </ThemeProvider>
    );
}