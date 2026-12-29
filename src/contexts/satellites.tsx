import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLayers, type SatelliteLayer } from "./layers";
import { apiSatelliteSource } from "@/lib/satellites/api";
import { loadUploadMeta, removeUpload, saveUpload, uploadSatelliteSource, type UploadMeta } from "@/lib/satellites/upload";
import type { Satellite } from "@/lib/satellites/types";
import { toast } from "@/components/ui/toast";
import i18n from "@/lib/i18n";

export type LayerStatus = "idle" | "loading" | "ready" | "error";
export type SourceMode = "api" | "upload";

export interface LayerState {
    status: LayerStatus;
    satellites: ReadonlyArray<Satellite>;
    error: string | null;
    cachedAt: Date | null;
    nextRefreshAt: Date | null;
    fromCache: boolean;
    origin: "api" | "cache" | "upload" | null;
}

type LayersState = Partial<Record<SatelliteLayer, LayerState>>;

interface SatellitesContextValue {
    layers: LayersState;
    getLayerState: (layer: SatelliteLayer) => LayerState;
    mode: SourceMode;
    setMode: (mode: SourceMode) => void;
    uploadMeta: UploadMeta | null;
    uploadFile: (file: File) => Promise<UploadMeta>;
    clearUpload: () => Promise<void>;
}

const MODE_STORAGE_KEY = "satellite-source";

const EMPTY_LAYER: LayerState = {
    status: "idle",
    satellites: [],
    error: null,
    cachedAt: null,
    nextRefreshAt: null,
    fromCache: false,
    origin: null,
};

const SatellitesContext = createContext<SatellitesContextValue | undefined>(undefined);

export function SatellitesProvider({ children }: { children: ReactNode }) {

    const { activeLayers } = useLayers();
    const [layers, setLayers] = useState<LayersState>({});
    const [mode, setModeState] = useState<SourceMode>(() =>
        window.localStorage.getItem(MODE_STORAGE_KEY) === "upload" ? "upload" : "api",
    );
    const [uploadMeta, setUploadMeta] = useState<UploadMeta | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const requestedRef = useRef<Set<SatelliteLayer>>(new Set());

    const source = mode === "upload" ? uploadSatelliteSource : apiSatelliteSource;

    useEffect(() => {
        loadUploadMeta().then((meta) => {
            setUploadMeta(meta);
            if (!meta && mode === "upload") setModeState("api");
        });
    }, [mode]);

    const reload = useCallback(() => {
        requestedRef.current.clear();
        setLayers({});
        setReloadKey((previous) => previous + 1);
    }, []);

    const setMode = useCallback((nextMode: SourceMode) => {
        window.localStorage.setItem(MODE_STORAGE_KEY, nextMode);
        setModeState(nextMode);
        reload();
        toast.add({
            type: "success",
            title: i18n.t(nextMode === "api" ? "map.source.changedApi" : "map.source.changedFile"),
        });
    }, [reload]);

    const uploadFile = useCallback(async (file: File) => {
        const meta = await saveUpload(file);
        setUploadMeta(meta);
        window.localStorage.setItem(MODE_STORAGE_KEY, "upload");
        setModeState("upload");
        reload();
        return meta;
    }, [reload]);

    const clearUpload = useCallback(async () => {
        await removeUpload();
        setUploadMeta(null);
        window.localStorage.setItem(MODE_STORAGE_KEY, "api");
        setModeState("api");
        reload();
    }, [reload]);

    useEffect(() => {
        for (const layer of activeLayers) {

            if (requestedRef.current.has(layer)) continue;
            requestedRef.current.add(layer);

            setLayers((previous) => ({
                ...previous,
                [layer]: { ...EMPTY_LAYER, status: "loading" },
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
                            origin: data.origin,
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
                            ...EMPTY_LAYER,
                            status: "error",
                            error: error instanceof Error ? error.message : "Unknown error",
                        },
                    }));
                });

        }
    }, [activeLayers, source, reloadKey]);

    const value = useMemo<SatellitesContextValue>(() => ({
        layers,
        getLayerState: (layer) => layers[layer] ?? EMPTY_LAYER,
        mode,
        setMode,
        uploadMeta,
        uploadFile,
        clearUpload,
    }), [layers, mode, setMode, uploadMeta, uploadFile, clearUpload]);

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
