import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckIcon, ClockIcon, CloudIcon, CookieIcon, DatabaseIcon, DownloadIcon, FileJsonIcon, LanguagesIcon, LaptopIcon, LayersIcon, MapIcon, MenuIcon, MoonIcon, RadarIcon, SatelliteIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useLayers, type SatelliteLayer } from "@/contexts/layers";
import { useSatellites } from "@/contexts/satellites";
import { useTheme, type Theme } from "@/contexts/theme";
import { useBasemap, type BasemapType } from "@/contexts/basemap";
import { LAYER_COLORS } from "@/lib/satellites/colors";
import { CacheInfoContent } from "../../map/elements/cache";
import { DownloadPanel } from "../../map/elements/download";
import { SourcePanel } from "../../map/elements/source";
import { PassesPanel } from "../../map/elements/passes";
import { TimeContent } from "../../map/elements/time";
import { COOKIE_POLICY_URL } from "../../cookies";

const LAYER_OPTIONS: ReadonlyArray<SatelliteLayer> = ["stations", "starlink", "visual", "weather", "navigation"];

const BASEMAP_OPTIONS: ReadonlyArray<BasemapType> = ["minimal", "satellite", "topographic", "night"];

const THEME_OPTIONS: ReadonlyArray<{ value: Theme; Icon: typeof SunIcon }> = [
    { value: "light", Icon: SunIcon },
    { value: "dark", Icon: MoonIcon },
    { value: "system", Icon: LaptopIcon },
];

export const MainMenu = () => {

    const { t: translation, i18n } = useTranslation();
    const { theme, setTheme } = useTheme();
    const { activeLayers, toggleLayer } = useLayers();
    const { mode, uploadMeta, layers } = useSatellites();
    const { basemap, setBasemap } = useBasemap();
    const [sourceOpen, setSourceOpen] = useState(false);
    const [downloadOpen, setDownloadOpen] = useState(false);
    const [passesOpen, setPassesOpen] = useState(false);

    const currentLanguage = (i18n.resolvedLanguage ?? i18n.language).startsWith("en") ? "en" : "es";

    return (
        <>
        
            <DropdownMenu>

                <Tooltip>
                    <TooltipTrigger render={<DropdownMenuTrigger render={<Button variant="secondary" size="icon" aria-label={translation("layout.menu.aria")} />} />}>
                        <MenuIcon className="h-4 w-4" aria-hidden="true" />
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{translation("layout.menu.tooltip")}</p>
                    </TooltipContent>
                </Tooltip>

                <DropdownMenuContent align="end" className="w-64 max-w-[calc(100vw-2rem)]">
                    <DropdownMenuGroup>

                        <DropdownMenuLabel>{translation("layout.menu.label")}</DropdownMenuLabel>
                    
                        <DropdownMenuSeparator />

                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="cursor-pointer">
                                <LayersIcon aria-hidden="true" />
                                {translation("layout.layers.label")}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="min-w-56">
                                {LAYER_OPTIONS.map((layer) => (
                                    <DropdownMenuCheckboxItem key={layer} checked={activeLayers.includes(layer)} disabled={mode === "upload" && !(uploadMeta && layer in uploadMeta.layers)} onCheckedChange={() => toggleLayer(layer)} onSelect={(event) => event.preventDefault()} className="cursor-pointer">
                                        <SatelliteIcon color={LAYER_COLORS[layer]} />
                                        <span className="flex-1">{translation(`layout.layers.options.${layer}`)}</span>
                                        {layers[layer] && <Badge variant="secondary" className="tabular-nums">{layers[layer].satellites.length.toLocaleString()}</Badge>}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="cursor-pointer">
                                <MapIcon aria-hidden="true" />
                                {translation("map.basemap.aria")}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="w-48">
                                {BASEMAP_OPTIONS.map((type) => (
                                    <DropdownMenuItem key={type} onClick={() => setBasemap(type)} className="flex cursor-pointer items-center justify-between gap-2">
                                        <span>{translation(`map.basemap.${type}`)}</span>
                                        {basemap === type && <CheckIcon className="h-4 w-4" aria-hidden="true" />}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="cursor-pointer">
                                <DatabaseIcon aria-hidden="true" />
                                {translation("layout.menu.cache")}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="p-0">
                                <CacheInfoContent />
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuItem className="cursor-pointer" onClick={() => setSourceOpen(true)}>
                            {mode === "api" ? <CloudIcon aria-hidden="true" /> : <FileJsonIcon aria-hidden="true" />}
                            {translation("map.source.title")}
                        </DropdownMenuItem>

                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="cursor-pointer">
                                <ClockIcon aria-hidden="true" />
                                {translation("map.time.title")}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="p-0">
                                <TimeContent />
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuItem className="cursor-pointer" onClick={() => setPassesOpen(true)}>
                            <RadarIcon aria-hidden="true" />
                            {translation("map.passes.title")}
                        </DropdownMenuItem>

                        <DropdownMenuItem className="cursor-pointer" onClick={() => setDownloadOpen(true)}>
                            <DownloadIcon aria-hidden="true" />
                            {translation("map.download.title")}
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="cursor-pointer">
                                <SunIcon aria-hidden="true" />
                                {translation("layout.theme.label")}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="w-40">
                                {THEME_OPTIONS.map(({ value, Icon }) => (
                                    <DropdownMenuItem key={value} onClick={() => setTheme(value)} className="flex cursor-pointer items-center justify-between gap-2">
                                        <span className="flex items-center gap-2">
                                            <Icon className="h-4 w-4" aria-hidden="true" />
                                            {translation(`layout.theme.options.${value}`)}
                                        </span>
                                        {theme === value && <CheckIcon className="h-4 w-4" aria-hidden="true" />}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="cursor-pointer">
                                <LanguagesIcon aria-hidden="true" />
                                {translation("layout.language.label")}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="w-40">
                                {(["es", "en"] as const).map((language) => (
                                    <DropdownMenuItem key={language} onClick={() => void i18n.changeLanguage(language)} className="flex cursor-pointer items-center justify-between gap-2">
                                        <span>{translation(`layout.language.options.${language}`)}</span>
                                        {currentLanguage === language && <CheckIcon className="h-4 w-4" aria-hidden="true" />}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem className="cursor-pointer" render={<a href={COOKIE_POLICY_URL} target="_blank" rel="noopener noreferrer" />}>
                            <CookieIcon aria-hidden="true" />
                            {translation("cookies.policy.title")}
                        </DropdownMenuItem>

                    </DropdownMenuGroup>

                </DropdownMenuContent>
            </DropdownMenu>

            <SourcePanel open={sourceOpen} onOpenChange={setSourceOpen} hideTrigger />
            <DownloadPanel open={downloadOpen} onOpenChange={setDownloadOpen} hideTrigger />
            <PassesPanel open={passesOpen} onOpenChange={setPassesOpen} hideTrigger />

        </>
    );
};
