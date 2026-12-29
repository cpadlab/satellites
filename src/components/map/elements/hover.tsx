import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { useLayers, type SatelliteLayer } from "@/contexts/layers";
import { useMap } from "@/contexts/map";
import { LAYER_COLORS } from "@/lib/satellites/colors";

interface HoveredSatellite {
    name: string;
    altitudeKm: number | null;
    layer: SatelliteLayer;
    x: number;
    y: number;
}

export const SatelliteHover = () => {

    const { map } = useMap();
    const { activeLayers } = useLayers();
    const { t: translation } = useTranslation();
    const [hovered, setHovered] = useState<HoveredSatellite | null>(null);

    useEffect(() => {

        if (!map) return;

        const handleMouseMove = (event: { point: { x: number; y: number } }) => {
            
            const layerIds = activeLayers.map((layer) => `satellites-${layer}`).filter((id) => map.getLayer(id));
            const features = layerIds.length > 0 ? map.queryRenderedFeatures([event.point.x, event.point.y], { layers: layerIds }) : [];

            if (features.length === 0) {
                map.getCanvas().style.cursor = "";
                setHovered(null);
                return;
            }

            const feature = features[0];
            const properties = feature.properties ?? {};
            const layer = activeLayers.find((candidate) => `satellites-${candidate}` === feature.layer.id);

            if (!layer) {
                setHovered(null);
                return;
            }

            map.getCanvas().style.cursor = "pointer";
            setHovered({
                name: String(properties.name ?? "-"),
                altitudeKm: typeof properties.altitudeKm === "number" ? properties.altitudeKm : null,
                layer,
                x: event.point.x,
                y: event.point.y,
            });

        };

        const handleMouseOut = () => {
            map.getCanvas().style.cursor = "";
            setHovered(null);
        };

        map.on("mousemove", handleMouseMove);
        map.on("mouseout", handleMouseOut);

        return () => {
            map.off("mousemove", handleMouseMove);
            map.off("mouseout", handleMouseOut);
        };

    }, [map, activeLayers]);

    if (!hovered) return null;

    return (
        <HoverCard open>
            <HoverCardTrigger render={(<span className="pointer-events-none fixed z-20 size-1" style={{ left: hovered.x, top: hovered.y }} aria-hidden="true" />)} />
            <HoverCardContent side="top" align="center" sideOffset={12} className="pointer-events-none w-auto p-3">
                <div className="flex flex-col gap-1 text-sm">
                    <p className="font-medium">{hovered.name}</p>
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-2 rounded-full" style={{ backgroundColor: LAYER_COLORS[hovered.layer] }} aria-hidden="true" />
                        {translation(`layout.layers.options.${hovered.layer}`)}
                    </p>
                    <p className="text-muted-foreground">{translation("map.satellite.altitude")}: {hovered.altitudeKm !== null ? `${Math.round(hovered.altitudeKm)} km` : "-"}</p>
                </div>
            </HoverCardContent>
        </HoverCard>
    );
};
