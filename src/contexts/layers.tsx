import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getUrlParam, setUrlParams } from '@/lib/url-state';

export type SatelliteLayer = 'stations' | 'starlink' | 'visual' | 'weather' | 'navigation';

const ALL_LAYERS: ReadonlyArray<SatelliteLayer> = ['stations', 'starlink', 'visual', 'weather', 'navigation'];

interface LayersContextValue {
    activeLayers: ReadonlyArray<SatelliteLayer>;
    isLayerActive: (layer: SatelliteLayer) => boolean;
    toggleLayer: (layer: SatelliteLayer) => void;
    setLayerActive: (layer: SatelliteLayer, active: boolean) => void;
}

interface LayersProviderProps {
    children: ReactNode;
    defaultLayers?: ReadonlyArray<SatelliteLayer>;
    storageKey?: string;
}

const LayersContext = createContext<LayersContextValue | undefined>(undefined);

function isSatelliteLayer(value: unknown): value is SatelliteLayer {
    return typeof value === 'string' && (ALL_LAYERS as ReadonlyArray<string>).includes(value);
}

function getStoredLayers(storageKey: string, fallback: ReadonlyArray<SatelliteLayer>): ReadonlyArray<SatelliteLayer> {

    if (typeof window === 'undefined') return fallback;

    try {
        const stored = window.localStorage.getItem(storageKey);
        if (stored) {
            const parsed: unknown = JSON.parse(stored);
            if (Array.isArray(parsed)) {
                return parsed.filter(isSatelliteLayer);
            }
        }
    } catch {}

    return fallback;

}

export function LayersProvider({ children, defaultLayers = ['stations', 'visual'], storageKey = 'layers' }: LayersProviderProps) {

    const [activeLayers, setActiveLayers] = useState<ReadonlyArray<SatelliteLayer>>(() => {
        const fromUrl = getUrlParam('layers')?.split(',').filter(isSatelliteLayer);
        return fromUrl && fromUrl.length > 0 ? fromUrl : getStoredLayers(storageKey, defaultLayers);
    });

    useEffect(() => {
        setUrlParams({ layers: activeLayers.join(',') });
    }, [activeLayers]);

    const persist = useCallback(
        (nextLayers: ReadonlyArray<SatelliteLayer>) => {
            try {
                window.localStorage.setItem(storageKey, JSON.stringify(nextLayers));
            } catch {}
        }, [storageKey]
    );

    const isLayerActive = useCallback(
        (layer: SatelliteLayer) => activeLayers.includes(layer),
        [activeLayers]
    );

    const setLayerActive = useCallback(
        (layer: SatelliteLayer, active: boolean) => {
            setActiveLayers((previous) => {
                const next = active ? previous.includes(layer) ? previous : [...previous, layer] : previous.filter((current) => current !== layer);
                persist(next);
                return next;
            });
        }, [persist]
    );

    const toggleLayer = useCallback(
        (layer: SatelliteLayer) => {
            setActiveLayers((previous) => {
                const next = previous.includes(layer) ? previous.filter((current) => current !== layer) : [...previous, layer];
                persist(next);
                return next;
            });
        }, [persist]
    );

    const value = useMemo<LayersContextValue>(
        () => ({
            activeLayers,
            isLayerActive,
            toggleLayer,
            setLayerActive,
        }),
        [activeLayers, isLayerActive, toggleLayer, setLayerActive]
    );

    return (
        <LayersContext.Provider value={value}>{children}</LayersContext.Provider>
    );
}

export function useLayers(): LayersContextValue {

    const context = useContext(LayersContext);

    if (!context) {
        throw new Error('useLayers must be used within a LayersProvider');
    }

    return context;

}