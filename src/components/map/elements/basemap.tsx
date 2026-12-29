import { useTranslation } from "react-i18next";
import { MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useBasemap, type BasemapType } from "@/contexts/basemap";

const BASEMAP_TYPES: BasemapType[] = ["minimal", "satellite", "topographic", "night"];

export const BasemapSelector = () => {

    const { t: translation } = useTranslation();
    const { basemap, setBasemap } = useBasemap();

    return (
        <DropdownMenu>

            <Tooltip>
                <TooltipTrigger render={<DropdownMenuTrigger render={<Button variant="secondary" size="icon" aria-label={translation("map.basemap.aria")} />} />}>
                    <MapIcon className="h-4 w-4" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{translation("map.basemap.tooltip")}</p>
                </TooltipContent>
            </Tooltip>

            <DropdownMenuContent align="start" side="top">
                <DropdownMenuRadioGroup value={basemap} onValueChange={(value) => setBasemap(value as BasemapType)}>
                    {BASEMAP_TYPES.map((type) => (
                        <DropdownMenuRadioItem key={type} value={type}>{translation(`map.basemap.${type}`)}</DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
            
        </DropdownMenu>
    );
};
