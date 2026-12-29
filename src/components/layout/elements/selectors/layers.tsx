import { LayersIcon, SatelliteIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useLayers } from "@/contexts/layers";
import { LAYER_COLORS } from "@/lib/satellites/colors";
import { useSatellites } from "@/contexts/satellites";

export type SatelliteLayer = "stations" | "starlink" | "visual" | "weather" | "navigation";

const LAYER_OPTIONS: ReadonlyArray<{
    value: SatelliteLayer;
    label: string;
}> = [
    { 
        value: "stations", 
        label: "layout.layers.options.stations" 
    },
    { 
        value: "starlink", 
        label: "layout.layers.options.starlink" 
    },
    { 
        value: "visual", 
        label: "layout.layers.options.visual" 
    },
    { 
        value: "weather", 
        label: "layout.layers.options.weather" 
    },
    { 
        value: "navigation", 
        label: "layout.layers.options.navigation" 
    },
];

export const LayersSelector = () => {

    const { t: translation } = useTranslation();
    const { activeLayers, toggleLayer } = useLayers();
    const { mode, uploadMeta, layers } = useSatellites();
    const total = activeLayers.reduce((sum, layer) => sum + (layers[layer]?.satellites.length ?? 0), 0);

    return (
        <DropdownMenu>

            <Tooltip>
                <TooltipTrigger render={<DropdownMenuTrigger render={<Button variant="secondary" className="relative" aria-label={translation("layout.layers.aria")} />} />}>
                    <LayersIcon className="h-4 w-4" aria-hidden="true" />
                    {total > 0 && <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 justify-center px-1 text-[10px] leading-none tabular-nums">{total.toLocaleString()}</Badge>}
                </TooltipTrigger>
                <TooltipContent>
                    <p>{translation("layout.layers.tooltip")}</p>
                </TooltipContent>
            </Tooltip>

            <DropdownMenuContent className="min-w-56 w-auto">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{translation("layout.layers.label")}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {LAYER_OPTIONS.map(({ value, label }) => (
                        <DropdownMenuCheckboxItem key={value} checked={activeLayers.includes(value)} disabled={mode === "upload" && !(uploadMeta && value in uploadMeta.layers)} onCheckedChange={() => toggleLayer(value)} onSelect={(event) => event.preventDefault()} className="cursor-pointer">
                            <SatelliteIcon color={LAYER_COLORS[value]} />
                            <span className="flex-1">{translation(label)}</span>
                            {layers[value] && <Badge variant="secondary" className="tabular-nums">{layers[value].satellites.length.toLocaleString()}</Badge>}
                        </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuGroup>
            </DropdownMenuContent>

        </DropdownMenu>
    );
};