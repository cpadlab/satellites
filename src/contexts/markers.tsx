import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import * as maplibregl from "maplibre-gl";

interface MarkersContextValue {
    hasMarkers: boolean;
    addMarker: (map: maplibregl.Map, longitude: number, latitude: number, color: string) => void;
    clearMarkers: () => void;
}

const MarkersContext = createContext<MarkersContextValue | null>(null);

export const MarkersProvider = ({ children }: { children: ReactNode }) => {

    const markersRef = useRef<maplibregl.Marker[]>([]);
    const [hasMarkers, setHasMarkers] = useState(false);

    const addMarker = useCallback((map: maplibregl.Map, longitude: number, latitude: number, color: string) => {
        const marker = new maplibregl.Marker({ color }).setLngLat([longitude, latitude]).addTo(map);
        markersRef.current.push(marker);
        setHasMarkers(true);
    }, []);

    const clearMarkers = useCallback(() => {
        markersRef.current.forEach((marker) => marker.remove());
        markersRef.current = [];
        setHasMarkers(false);
    }, []);

    return <MarkersContext.Provider value={{ hasMarkers, addMarker, clearMarkers }}>{children}</MarkersContext.Provider>;
};

export const useMarkers = () => {
    const context = useContext(MarkersContext);
    if (!context) throw new Error("useMarkers must be used within MarkersProvider");
    return context;
};
