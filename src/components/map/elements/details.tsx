import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CrosshairIcon, Share2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { useLayers, type SatelliteLayer } from "@/contexts/layers";
import { useMap } from "@/contexts/map";
import { useSatellites } from "@/contexts/satellites";
import { LAYER_COLORS } from "@/lib/satellites/colors";
import { orbitTrack, propagateSatellites } from "@/lib/satellites/propagate";
import type { Satellite } from "@/lib/satellites/types";
import { getUrlParam, setUrlParams } from "@/lib/url-state";
import { useTime } from "@/contexts/time";

interface SelectedSatellite {
    satellite: Satellite;
    layer: SatelliteLayer;
}

function useIsMobile(): boolean {

    const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches);

    useEffect(() => {
        const query = window.matchMedia("(max-width: 767px)");
        const handleChange = () => setIsMobile(query.matches);
        query.addEventListener("change", handleChange);
        return () => query.removeEventListener("change", handleChange);
    }, []);

    return isMobile;

}

const DetailRow = ({ label, value }: { label: string; value: string }) => (
    <div className="flex items-baseline justify-between gap-4 py-1.5 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-right font-medium tabular-nums">{value}</span>
    </div>
);

export const SatelliteDetails = () => {

    const { map } = useMap();
    const { activeLayers } = useLayers();
    const { layers } = useSatellites();
    const { t: translation, i18n } = useTranslation();
    const isMobile = useIsMobile();
    const [selected, setSelected] = useState<SelectedSatellite | null>(null);
    const [now, setNow] = useState(() => new Date());
    const [following, setFollowing] = useState(false);
    const { now: timeNow, offsetMinutes } = useTime();

    useEffect(() => {

        if (!map) return;

        const handleClick = (event: { point: { x: number; y: number } }) => {
            
            const layerIds = activeLayers.map((layer) => `satellites-${layer}`).filter((id) => map.getLayer(id));
            const features = layerIds.length > 0 ? map.queryRenderedFeatures([event.point.x, event.point.y], { layers: layerIds }) : [];

            if (features.length === 0) return;

            const feature = features[0];
            const layer = activeLayers.find((candidate) => `satellites-${candidate}` === feature.layer.id);
            const noradId = feature.properties?.noradId;
            const satellite = layer ? layers[layer]?.satellites.find((candidate) => candidate.NORAD_CAT_ID === noradId) : undefined;

            if (layer && satellite) { setSelected({ satellite, layer }); setFollowing(false); }

        };

        map.on("click", handleClick);

        const handleSelectSatellite = (event: Event) => {
            const { noradId, layer } = (event as CustomEvent<{ noradId: number; layer: SatelliteLayer }>).detail;
            const satellite = layers[layer]?.satellites.find((item) => item.NORAD_CAT_ID === noradId);
            if (satellite) { setSelected({ satellite, layer }); setFollowing(false); }
        };
        window.addEventListener("select-satellite", handleSelectSatellite);
        return () => {
            map.off("click", handleClick);
            window.removeEventListener("select-satellite", handleSelectSatellite);
        };

    }, [map, activeLayers, layers]);

    useEffect(() => {
        if (!selected) return;
        const interval = window.setInterval(() => setNow(timeNow()), 1000);
        return () => window.clearInterval(interval);
    }, [selected, timeNow]);

    useEffect(() => {
        if (selected) setUrlParams({ sat: String(selected.satellite.NORAD_CAT_ID), layer: selected.layer });
    }, [selected]);

    useEffect(() => {
        const noradId = Number(getUrlParam("sat"));
        const layer = getUrlParam("layer") as SatelliteLayer | null;
        if (!noradId || !layer || selected) return;
        const satellite = layers[layer]?.satellites.find((item) => item.NORAD_CAT_ID === noradId);
        if (satellite) setSelected({ satellite, layer });
    }, [layers, selected]);

    useEffect(() => {

        if (!map || !selected) return;

        const draw = () => {
            const data = { type: "Feature" as const, properties: {}, geometry: { type: "MultiLineString" as const, coordinates: orbitTrack(selected.satellite, timeNow()) } };
            const source = map.getSource("satellite-orbit") as { setData: (data: unknown) => void } | undefined;
            if (source) source.setData(data);
            else map.addSource("satellite-orbit", { type: "geojson", data, lineMetrics: true });
            if (!map.getLayer("satellite-orbit")) {
                map.addLayer({ id: "satellite-orbit", type: "line", source: "satellite-orbit", paint: { "line-width": 2, "line-opacity": 0.85, "line-gradient": ["interpolate", ["linear"], ["line-progress"], 0, LAYER_COLORS[selected.layer], 1, LAYER_COLORS[selected.layer]] } });
            }
        };

        draw();

        let frame = 0;
        const start = performance.now();
        const animate = (time: number) => {
            const progress = Math.min((time - start) / 1200, 1);
            if (map.getLayer("satellite-orbit")) {
                const color = LAYER_COLORS[selected.layer];
                map.setPaintProperty("satellite-orbit", "line-gradient", ["interpolate", ["linear"], ["line-progress"], 0, color, Math.max(progress, 0.001), color, Math.min(progress + 0.001, 1), "rgba(0, 0, 0, 0)"]);
            }
            if (progress < 1) frame = requestAnimationFrame(animate);
        };
        frame = requestAnimationFrame(animate);

        const interval = window.setInterval(draw, 30000);
        map.on("style.load", draw);

        return () => {
            cancelAnimationFrame(frame);
            window.clearInterval(interval);
            map.off("style.load", draw);
            if (map.getLayer("satellite-orbit")) map.removeLayer("satellite-orbit");
            if (map.getSource("satellite-orbit")) map.removeSource("satellite-orbit");
        };

    }, [map, selected, timeNow, offsetMinutes]);

    useEffect(() => {

        if (!map || !selected || !following) return;

        const center = () => {
            const [position] = propagateSatellites([selected.satellite], timeNow());
            if (position) map.jumpTo({ center: [position.longitude, position.latitude] });
        };

        center();
        const interval = window.setInterval(center, 1000);
        const stop = () => setFollowing(false);
        map.on("dragstart", stop);

        return () => {
            window.clearInterval(interval);
            map.off("dragstart", stop);
        };

    }, [map, selected, following, timeNow]);

    const position = useMemo(
        () => selected ? propagateSatellites([selected.satellite], now)[0] : undefined,
        [selected, now],
    );

    const satellite = selected?.satellite;
    const periodMinutes = satellite && satellite.MEAN_MOTION > 0 ? 1440 / satellite.MEAN_MOTION : null;
    const epoch = satellite ? new Date(satellite.EPOCH) : null;

    return (
        <Drawer open={selected !== null} onOpenChange={(open) => { if (!open) { setSelected(null); setFollowing(false); setUrlParams({ sat: null, layer: null }); } }} swipeDirection={isMobile ? "down" : "right"} showSwipeHandle modal={false}>
            <DrawerContent className="data-[swipe-axis=x]:w-96">
                {selected && satellite && (
                    <>
                        
                        <DrawerHeader>
                            <DrawerTitle>{satellite.OBJECT_NAME}</DrawerTitle>
                            <DrawerDescription className="flex items-center gap-1.5">
                                <span className="size-2 rounded-full" style={{ backgroundColor: LAYER_COLORS[selected.layer] }} aria-hidden="true" />
                                {translation(`layout.layers.options.${selected.layer}`)}
                            </DrawerDescription>
                        </DrawerHeader>

                        <div className="flex-1 overflow-y-auto px-4 pb-4">
                            <DetailRow label={translation("map.satellite.altitude")} value={position ? `${Math.round(position.altitudeKm).toLocaleString(i18n.language)} km` : "-"} />
                            <DetailRow label={translation("map.satellite.velocity")} value={position ? `${position.velocityKmS.toFixed(2)} km/s` : "-"} />
                            <DetailRow label={translation("map.satellite.norad")} value={String(satellite.NORAD_CAT_ID)} />
                            <DetailRow label={translation("map.satellite.objectId")} value={satellite.OBJECT_ID} />
                            <DetailRow label={translation("map.satellite.inclination")} value={`${satellite.INCLINATION.toFixed(2)}°`} />
                            <DetailRow label={translation("map.satellite.eccentricity")} value={satellite.ECCENTRICITY.toFixed(6)} />
                            <DetailRow label={translation("map.satellite.period")} value={periodMinutes ? translation("map.satellite.minutes", { count: Math.round(periodMinutes) }) : "-"} />
                            <DetailRow label={translation("map.satellite.epoch")} value={epoch ? new Intl.DateTimeFormat(i18n.language, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", }).format(epoch) : "-"} />
                        </div>

                        <DrawerFooter className="flex-row gap-2">
                            <Button variant="secondary" className="flex-1" onClick={() => { void navigator.clipboard.writeText(window.location.href); toast.add({ type: "success", title: translation("map.satellite.copied") }); }}>
                                <Share2Icon className="h-4 w-4" aria-hidden="true" />
                                {translation("map.satellite.share")}
                            </Button>
                            <Button variant={following ? "default" : "secondary"} className="flex-1" onClick={() => setFollowing((value) => !value)}>
                                <CrosshairIcon className="h-4 w-4" aria-hidden="true" />
                                {translation(following ? "map.satellite.following" : "map.satellite.follow")}
                            </Button>
                        </DrawerFooter>
                    </>
                )}
            </DrawerContent>
        </Drawer>
    );
};
