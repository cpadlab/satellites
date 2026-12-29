import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { useMap } from "@/contexts/map";
import { useBasemap, type BasemapType } from "@/contexts/basemap";
import darkStyle from "@/assets/mapgl/dark.json";
import lightStyle from "@/assets/mapgl/light.json";

maplibregl.setWorkerUrl(workerUrl);

const DARK_STYLE = darkStyle as maplibregl.StyleSpecification;
const LIGHT_STYLE = lightStyle as maplibregl.StyleSpecification;

const rasterStyle = (tiles: string[], attribution: string, maxzoom: number): maplibregl.StyleSpecification => ({
    version: 8,
    sources: { basemap: { type: "raster", tiles, tileSize: 256, attribution, maxzoom } },
    layers: [{ id: "basemap", type: "raster", source: "basemap" }],
});

const SATELLITE_STYLE = rasterStyle(["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"], "Esri, Maxar, Earthstar Geographics", 18);
const TOPOGRAPHIC_STYLE = rasterStyle(["https://a.tile.opentopomap.org/{z}/{x}/{y}.png", "https://b.tile.opentopomap.org/{z}/{x}/{y}.png", "https://c.tile.opentopomap.org/{z}/{x}/{y}.png"], "OpenTopoMap (CC-BY-SA)", 17);

const NIGHT_STYLE = rasterStyle(["https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png"], "NASA Earthdata, VIIRS Black Marble", 8);

const styleFor = (basemap: BasemapType, dark: boolean) => basemap === "satellite" ? SATELLITE_STYLE : basemap === "topographic" ? TOPOGRAPHIC_STYLE : basemap === "night" ? NIGHT_STYLE : dark ? DARK_STYLE : LIGHT_STYLE;

export function MapView({ dark }: { dark: boolean }) {

    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const { basemap } = useBasemap();
    const styleRef = useRef(styleFor(basemap, dark));
    const { setMap } = useMap();

    useEffect(() => {

        if (!containerRef.current || mapRef.current) return;

        mapRef.current = new maplibregl.Map({
            container: containerRef.current,
            style: styleRef.current,
            center: [-2.46, 36.84],
            zoom: 3,
            attributionControl: false, 
            dragRotate: false, 
            pitchWithRotate: false, 
            touchPitch: false, 
            maxPitch: 0,
        });

        setMap(mapRef.current);

        return () => {
            setMap(null);
            mapRef.current?.remove();
            mapRef.current = null;
        };

    }, []);

    useEffect(() => {
        const next = styleFor(basemap, dark);
        if (!mapRef.current || styleRef.current === next) return;
        styleRef.current = next;
        mapRef.current.setStyle(next);
    }, [basemap, dark]);

    return <div ref={containerRef} className="absolute w-full h-full inset-0 z-1" />;

}