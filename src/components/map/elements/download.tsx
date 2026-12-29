import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLayers, type SatelliteLayer } from "@/contexts/layers";
import { useSatellites } from "@/contexts/satellites";
import { LAYER_COLORS } from "@/lib/satellites/colors";
import type { Satellite } from "@/lib/satellites/types";

const ALL_LAYERS: ReadonlyArray<SatelliteLayer> = ["stations", "starlink", "visual", "weather", "navigation"];

export const DownloadPanel = ({ open: controlledOpen, onOpenChange, hideTrigger = false }: { open?: boolean; onOpenChange?: (open: boolean) => void; hideTrigger?: boolean } = {}) => {

    const { t: translation } = useTranslation();
    const { activeLayers } = useLayers();
    const { getLayerState } = useSatellites();
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = (nextOpen: boolean) => { setInternalOpen(nextOpen); onOpenChange?.(nextOpen); };
    const [selected, setSelected] = useState<ReadonlyArray<SatelliteLayer>>([]);

    const availableLayers = useMemo(
        () => ALL_LAYERS.filter((layer) => getLayerState(layer).status === "ready"),
        [getLayerState],
    );

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            setSelected(activeLayers.filter((layer) => availableLayers.includes(layer)));
        }
        setOpen(nextOpen);
    };

    const toggleSelected = (layer: SatelliteLayer, checked: boolean) => {
        setSelected((previous) => checked ? [...previous, layer] : previous.filter((candidate) => candidate !== layer));
    };

    const handleDownload = () => {
        
        const data: Partial<Record<SatelliteLayer, ReadonlyArray<Satellite>>> = {};
        for (const layer of selected) {
            data[layer] = getLayerState(layer).satellites;
        }

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `satellites-${new Date().toISOString().slice(0, 19).replaceAll(":", "-")}.json`;
        link.click();
        URL.revokeObjectURL(url);
        setOpen(false);

    };

    return (
        <div className={hideTrigger ? undefined : "fixed bottom-4 left-16 z-10"}>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                
                {!hideTrigger && (
                    <DialogTrigger render={<Button variant="secondary" size="icon" aria-label={translation("map.download.aria")} />}>
                        <DownloadIcon className="h-4 w-4" aria-hidden="true" />
                    </DialogTrigger>
                )}

                <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md">

                    <DialogHeader>
                        <DialogTitle>{translation("map.download.title")}</DialogTitle>
                        <DialogDescription>{translation("map.download.description")}</DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col gap-1">
                        {ALL_LAYERS.map((layer) => {
                            const state = getLayerState(layer);
                            const available = state.status === "ready";
                            return (
                                <label key={layer} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm hover:bg-accent has-disabled:cursor-not-allowed has-disabled:opacity-50">
                                    <Checkbox checked={selected.includes(layer)} disabled={!available} onCheckedChange={(checked) => toggleSelected(layer, checked === true)} />
                                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: LAYER_COLORS[layer] }} aria-hidden="true" />
                                    <span className="min-w-0 flex-1 leading-snug">{translation(`layout.layers.options.${layer}`)}</span>
                                    <span className="shrink-0 text-right text-xs whitespace-nowrap text-muted-foreground sm:text-sm">{available ? translation("map.download.elements", { count: state.satellites.length }) : translation("map.download.notAvailable")}</span>
                                </label>
                            );
                        })}
                    </div>

                    <DialogFooter>
                        <Button onClick={handleDownload} disabled={selected.length === 0}>
                            <DownloadIcon aria-hidden="true" />
                            <span>{translation("map.download.download")}</span>
                        </Button>
                    </DialogFooter>

                </DialogContent>

            </Dialog>
        </div>
    );
};
