import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDownIcon, DatabaseIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { useLayers, type SatelliteLayer } from "@/contexts/layers";
import { useSatellites } from "@/contexts/satellites";
import { LAYER_COLORS } from "@/lib/satellites/colors";

const ALL_LAYERS: ReadonlyArray<SatelliteLayer> = ["stations", "starlink", "visual", "weather", "navigation"];

function formatDuration(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) return `${hours}h ${minutes}min ${seconds}s`;
    if (minutes > 0) return `${minutes}min ${seconds}s`;
    return `${seconds}s`;
}

function formatDate(date: Date, locale: string): string {
    return new Intl.DateTimeFormat(locale, {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).format(date);
}

const LayerCacheCollapsible = ({ layer, now }: { layer: SatelliteLayer; now: Date }) => {

    const { t: translation, i18n } = useTranslation();
    const { getLayerState } = useSatellites();
    const state = getLayerState(layer);

    return (
        <Collapsible className="group/collapsible">
            
            <CollapsibleTrigger className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-accent">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: LAYER_COLORS[layer] }} aria-hidden="true" />
                <span className="flex-1">{translation(`layout.layers.options.${layer}`)}</span>
                <ChevronDownIcon className="size-3.5 text-muted-foreground transition-transform group-data-open/collapsible:rotate-180" aria-hidden="true" />
            </CollapsibleTrigger>

            <CollapsibleContent>
                <div className="flex flex-col gap-1 px-2 pt-1 pb-2 pl-6 text-sm">
                    {state.status === "ready" && state.cachedAt && state.nextRefreshAt ? (
                        <>
                            <p>{translation("layout.layers.cache.elements", { count: state.satellites.length })}</p>
                            <p className="text-muted-foreground">
                                {translation("layout.layers.cache.cached", {
                                    relative: translation("layout.layers.cache.ago", {
                                        duration: formatDuration(Math.max(0, Math.floor((now.getTime() - state.cachedAt.getTime()) / 1000))),
                                    }),
                                    date: formatDate(state.cachedAt, i18n.language),
                                })}
                            </p>
                            <p className="text-muted-foreground">
                                {translation("layout.layers.cache.next", {
                                    relative: translation("layout.layers.cache.in", {
                                        duration: formatDuration(Math.max(0, Math.floor((state.nextRefreshAt.getTime() - now.getTime()) / 1000))),
                                    }),
                                    date: formatDate(state.nextRefreshAt, i18n.language),
                                })}
                            </p>
                            <p className="text-muted-foreground">{translation(state.origin === "upload" ? "layout.layers.cache.sourceUpload" : state.fromCache ? "layout.layers.cache.sourceCache" : "layout.layers.cache.sourceApi")}</p>
                        </>
                    ) : (
                        <p className="text-muted-foreground">{translation(state.status === "loading" ? "layout.layers.cache.loading" : state.status === "error" ? "layout.layers.cache.error" : "layout.layers.cache.notCached")}</p>
                    )}
                </div>
            </CollapsibleContent>

        </Collapsible>
    );
};

export const CacheInfoContent = () => {

    const { activeLayers } = useLayers();
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const interval = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(interval);
    }, []);

    const visibleLayers = ALL_LAYERS.filter((layer) => activeLayers.includes(layer));

    return (
        <div className="flex max-h-[70dvh] w-80 max-w-[calc(100vw-2rem)] flex-col overflow-y-auto p-2">
            {visibleLayers.map((layer) => (
                <LayerCacheCollapsible key={layer} layer={layer} now={now} />
            ))}
        </div>
    );
};

export const CachePanel = () => {

    const { t: translation } = useTranslation();
    const { activeLayers } = useLayers();

    if (activeLayers.length === 0) return null;

    return (
        <div className="fixed bottom-4 left-4 z-10">
            <HoverCard>
                <HoverCardTrigger delay={200} closeDelay={200} render={<Button variant="secondary" size="icon" aria-label={translation("layout.layers.label")} />}>
                    <DatabaseIcon className="h-4 w-4" aria-hidden="true" />
                </HoverCardTrigger>
                <HoverCardContent side="top" align="start" className="w-auto p-0">
                    <CacheInfoContent />
                </HoverCardContent>
            </HoverCard>
        </div>
    );
};
