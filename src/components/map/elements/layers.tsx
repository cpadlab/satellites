import { useEffect } from "react";
import type * as maplibregl from "maplibre-gl";
import { useLayers, type SatelliteLayer } from "@/contexts/layers";
import { useMap } from "@/contexts/map";
import { useSatellites } from "@/contexts/satellites";
import { useTime } from "@/contexts/time";
import { positionsToGeoJSON, propagateSatellites } from "@/lib/satellites/propagate";
import { LAYER_COLORS } from "@/lib/satellites/colors";

const UPDATE_INTERVAL_MS = 1000;

function sourceId(layer: SatelliteLayer): string {
    return `satellites-${layer}`;
}

function ensureLayer(map: maplibregl.Map, layer: SatelliteLayer) {
    
    if (!map.getSource(sourceId(layer))) {
        map.addSource(sourceId(layer), {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
        });
    }

    if (!map.getLayer(sourceId(layer))) {
        map.addLayer({
            id: sourceId(layer),
            type: "circle",
            source: sourceId(layer),
            paint: {
                "circle-radius": ["interpolate", ["linear"], ["zoom"], 0, 2, 6, 4, 12, 6],
                "circle-color": LAYER_COLORS[layer],
                "circle-opacity": 0.9,
                "circle-stroke-width": 1,
                "circle-stroke-color": "#ffffff",
                "circle-stroke-opacity": 0.6,
            },
        });
    }

}

function removeLayer(map: maplibregl.Map, layer: SatelliteLayer) {
    if (map.getLayer(sourceId(layer))) map.removeLayer(sourceId(layer));
    if (map.getSource(sourceId(layer))) map.removeSource(sourceId(layer));
}

export const SatelliteLayers = () => {

    const { map } = useMap();
    const { activeLayers } = useLayers();
    const { layers } = useSatellites();
    const { now, offsetMinutes } = useTime();

    useEffect(() => {

        if (!map) return;

        const update = () => {
            
            const allLayers: ReadonlyArray<SatelliteLayer> = ["stations", "starlink", "visual", "weather", "navigation"];
            for (const layer of allLayers) {
                if (!activeLayers.includes(layer)) removeLayer(map, layer);
            }
            
            if (!map.isStyleLoaded()) return;
            for (const layer of activeLayers) {
                ensureLayer(map, layer);
                const state = layers[layer];
                if (!state || state.status !== "ready") continue;
                const source = map.getSource(sourceId(layer)) as maplibregl.GeoJSONSource | undefined;
                source?.setData(positionsToGeoJSON(propagateSatellites(state.satellites, now())));
            }

        };

        const handleStyleLoad = () => update();

        update();
        map.on("style.load", handleStyleLoad);
        const interval = window.setInterval(update, UPDATE_INTERVAL_MS);

        return () => {
            window.clearInterval(interval);
            map.off("style.load", handleStyleLoad);
        };

    }, [map, activeLayers, layers, now, offsetMinutes]);

    useEffect(() => {
        
        if (!map) return;
        const allLayers: ReadonlyArray<SatelliteLayer> = ["stations", "starlink", "visual", "weather", "navigation"];
        
        for (const layer of allLayers) {
            if (!activeLayers.includes(layer)) {
                removeLayer(map, layer);
            }
        }

    }, [map, activeLayers]);

    return null;
};
