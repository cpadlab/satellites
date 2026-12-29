import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import darkStyle from "@/assets/mapgl/dark.json";
import lightStyle from "@/assets/mapgl/light.json";
import { useMap } from "@/contexts/map";

maplibregl.setWorkerUrl(workerUrl);

const DARK_STYLE = darkStyle as maplibregl.StyleSpecification;
const LIGHT_STYLE = lightStyle as maplibregl.StyleSpecification;

export function MapView({ dark }: { dark: boolean }) {

    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const styleRef = useRef(dark ? DARK_STYLE : LIGHT_STYLE);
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
        const next = dark ? DARK_STYLE : LIGHT_STYLE;
        if (!mapRef.current || styleRef.current === next) return;
        styleRef.current = next;
        mapRef.current.setStyle(next);
    }, [dark]);

    return <div ref={containerRef} className="absolute w-full h-full inset-0 z-1" />;

}