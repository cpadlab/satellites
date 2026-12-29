import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type * as maplibregl from "maplibre-gl";

interface MapContextValue {
    map: maplibregl.Map | null;
    setMap: (map: maplibregl.Map | null) => void;
}

const MapContext = createContext<MapContextValue | undefined>(undefined);

export function MapProvider({ children }: { children: ReactNode }) {

    const [map, setMap] = useState<maplibregl.Map | null>(null);

    const value = useMemo<MapContextValue>(() => ({ map, setMap }), [map]);

    return (
        <MapContext.Provider value={value}>{children}</MapContext.Provider>
    );
}

export function useMap(): MapContextValue {

    const context = useContext(MapContext);

    if (!context) {
        throw new Error("useMap must be used within a MapProvider");
    }

    return context;
}
