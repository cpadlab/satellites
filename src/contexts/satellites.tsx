import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLayers, type SatelliteLayer } from "./layers";
import { apiSatelliteSource } from "@/lib/satellites/api";
import type { Satellite, SatelliteSource } from "@/lib/satellites/types";
import { toast } from "@/components/ui/toast";
import i18n from "@/lib/i18n";

export type LayerStatus = "idle" | "loading" | "ready" | "error";

export interface LayerState {
    status: LayerStatus;
    satellites: ReadonlyArray<Satellite>;
    error: string | null;
    cachedAt: Date | null;
    nextRefreshAt: Date | null;
    fromCache: boolean;
}

type LayersState = Partial<Record<SatelliteLayer, LayerState>>;

interface SatellitesContextValue {
    layers: LayersState;
    getLayerState: (layer: SatelliteLayer) => LayerState;
}

interface SatellitesProviderProps {
    children: ReactNode;
    source?: SatelliteSource;
}

const EMPTY_LAYER: LayerState = { status: "idle", satellites: [], error: null, cachedAt: null, nextRefreshAt: null, fromCache: false };

const SatellitesContext = createContext<SatellitesContextValue | undefined>(undefined);

export function SatellitesProvider({ children, source = apiSatelliteSource }: SatellitesProviderProps) {

    const { activeLayers } = useLayers();
    const [layers, setLayers] = useState<LayersState>({});
    const requestedRef = useRef<Set<SatelliteLayer>>(new Set());

    useEffect(() => {
        for (const layer of activeLayers) {

            if (requestedRef.current.has(layer)) continue;
            requestedRef.current.add(layer);

            setLayers((previous) => ({
                ...previous,
                [layer]: { status: "loading", satellites: [], error: null, cachedAt: null, nextRefreshAt: null, fromCache: false },
            }));

            source.getLayer(layer)
                .then((data) => {
                    setLayers((previous) => ({
                        ...previous,
                        [layer]: {
                            status: "ready",
                            satellites: data.satellites,
                            error: null,
                            cachedAt: data.cachedAt,
                            nextRefreshAt: data.nextRefreshAt,
                            fromCache: data.fromCache,
                        },
                    }));
                })
                .catch((error: unknown) => {
                    requestedRef.current.delete(layer);
                    toast.add({
                        type: "error",
                        title: i18n.t("map.error.title", {
                            layer: i18n.t(`layout.layers.options.${layer}`),
                        }),
                        description: i18n.t("map.error.description"),
                    });
                    setLayers((previous) => ({
                        ...previous,
                        [layer]: {
                            status: "error",
                            satellites: [],
                            error: error instanceof Error ? error.message : "Unknown error",
                            cachedAt: null,
                            nextRefreshAt: null,
                            fromCache: false,
                        },
                    }));
                });
                
        }
    }, [activeLayers, source]);

    const value = useMemo<SatellitesContextValue>(() => ({
        layers,
        getLayerState: (layer) => layers[layer] ?? EMPTY_LAYER,
    }), [layers]);

    return (
        <SatellitesContext.Provider value={value}>{children}</SatellitesContext.Provider>
    );
}

export function useSatellites(): SatellitesContextValue {

    const context = useContext(SatellitesContext);

    if (!context) {
        throw new Error("useSatellites must be used within a SatellitesProvider");
    }

    return context;
}
