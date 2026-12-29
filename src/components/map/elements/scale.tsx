import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useMap } from "@/contexts/map";

const MAX_WIDTH_PX = 120;
const NICE_DISTANCES_M = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000, 2000000, 5000000];

function formatDistance(meters: number): string {
    return meters >= 1000 ? `${meters / 1000} km` : `${meters} m`;
}

export const MapScale = () => {

    const { map } = useMap();
    const [scale, setScale] = useState<{ label: string; width: number } | null>(null);

    useEffect(() => {

        if (!map) return;

        const update = () => {
            const center = map.getCenter();
            const point = map.project(center);
            const offset = map.unproject([point.x + MAX_WIDTH_PX, point.y]);
            const maxMeters = center.distanceTo(offset);
            const distance = [...NICE_DISTANCES_M].reverse().find((candidate) => candidate <= maxMeters) ?? NICE_DISTANCES_M[0];
            setScale({ label: formatDistance(distance), width: Math.round(MAX_WIDTH_PX * distance / maxMeters) });
        };

        update();
        map.on("zoom", update);
        map.on("move", update);

        return () => {
            map.off("zoom", update);
            map.off("move", update);
        };

    }, [map]);

    if (!scale) return null;

    return (
        <div className="fixed right-4 bottom-4 z-10 max-md:bottom-20 flex flex-col items-end gap-1">
            <Badge variant="secondary" className="tabular-nums">{scale.label}</Badge>
            <div className="h-1.5 border-x border-b border-foreground/60" style={{ width: scale.width }} aria-hidden="true" />
        </div>
    );
};
