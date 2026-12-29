import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SearchPlaces } from "./elements/search";
import { MainMenu } from "./elements/menu";
import { ThemeSelector } from "./elements/selectors/theme";
import { LanguageSelector } from "./elements/selectors/language";
import { LayersSelector } from "./elements/selectors/layers";
import { CachePanel } from "../map/elements/cache";
import { DownloadPanel } from "../map/elements/download";
import { SourcePanel } from "../map/elements/source";
import Logo from "@/assets/logo";
import { MapControls } from "../map/elements/controls";
import { MapScale } from "../map/elements/scale";
import { ClearMarkersButton } from "../map/elements/markers";
import { BasemapSelector } from "../map/elements/basemap";
import { PassesPanel } from "../map/elements/passes";
import { MapAttribution } from "../map/elements/attribution";
import { TimePanel } from "../map/elements/time";
import { SatelliteLayers } from "../map/elements/layers";
import { SatelliteHover } from "../map/elements/hover";
import { SatelliteDetails } from "../map/elements/details";

interface LayoutProps {
    children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {

    const { t: translation } = useTranslation();

    return (
        <div className="relative min-h-dvh max-h-dvh h-dvh overflow-hidden">

            <div className="fixed inset-0 z-50 hidden flex-col items-center justify-center gap-4 bg-background px-6 text-center max-[319px]:flex" role="alert">
                <Logo className="size-10 text-primary" />
                <div className="flex flex-col gap-2">
                    <p className="text-base font-semibold">{translation("layout.tooSmall.title")}</p>
                    <p className="text-sm text-muted-foreground">{translation("layout.tooSmall.description")}</p>
                </div>
            </div>

            <div className="fixed top-4 left-4 flex gap-2 items-center z-10">
                <Logo className="size-5 text-primary" />
                <div>
                    <p className="text-sm leading-none font-semibold">Satellites</p>
                    <p className="text-xs leading-none">By <a target="_blank" className="hover:border-b" href="https://cpadlab.github.io/">Carlos Padilla</a></p>
                </div>
            </div>

            <div className="fixed top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 max-md:top-3 max-md:right-16 max-md:left-40 max-md:translate-x-0">
                <div className="w-80 max-w-[calc(100vw-11rem)] max-md:w-full max-md:min-w-0 max-md:max-w-none">
                    <SearchPlaces />
                </div>
                <div className="max-md:hidden">
                    <LayersSelector />
                </div>
            </div>
            
            <div className="fixed top-4 right-4 flex gap-2 z-10">
                <div className="flex gap-2 max-md:hidden">
                    <ClearMarkersButton />
                    <ThemeSelector />
                    <LanguageSelector />
                </div>
                <div className="flex gap-2 md:hidden [&>div]:hidden">
                    <ClearMarkersButton />
                    <MainMenu />
                </div>
            </div>
            
            {children}

            <div className="max-md:hidden">
                <div className="fixed bottom-4 left-40 z-10 flex gap-2 max-md:hidden">
                <BasemapSelector />
                <PassesPanel />
                <TimePanel />
            </div>
            <CachePanel />
                <DownloadPanel />
                <SourcePanel />
            </div>

            <MapControls />
            <MapScale />
            <MapAttribution />

            <SatelliteLayers />
            <SatelliteHover />
            <SatelliteDetails />

        </div>
    );
};

export default Layout;