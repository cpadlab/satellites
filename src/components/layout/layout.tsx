import type { ReactNode } from "react";
import { ThemeSelector } from "./elements/selectors/theme";
import { LanguageSelector } from "./elements/selectors/language";
import { SearchPlaces } from "./elements/search";
import { LayersSelector } from "./elements/selectors/layers";
import Logo from "@/assets/logo";
import { MapControls } from "../map/elements/controls";
import { SatelliteLayers } from "../map/elements/layers";
import { CachePanel } from "../map/elements/cache";
import { SatelliteHover } from "../map/elements/hover";
import { SatelliteDetails } from "../map/elements/details";
import { DownloadPanel } from "../map/elements/download";
import { SourcePanel } from "../map/elements/source";

interface LayoutProps {
    children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
    return (
        <div className="relative min-h-dvh max-h-dvh h-dvh overflow-hidden">

            <div className="fixed top-4 left-4 flex gap-2 items-center z-10">
                <Logo className="size-5 text-primary" />
                <div>
                    <p className="text-sm leading-none font-semibold">Satellites</p>
                    <p className="text-xs leading-none">By <a target="_blank" className="hover:border-b" href="https://cpadlab.github.io/">Carlos Padilla</a></p>
                </div>
            </div>

            <div className="fixed top-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                <SearchPlaces />
                <LayersSelector />
            </div>
            
            <div className="fixed top-4 right-4 flex gap-2 z-10">
                <ThemeSelector />
                <LanguageSelector />
            </div>
            
            {children}

            <DownloadPanel />

            <SourcePanel />
            <CachePanel />
            <MapControls />

            <SatelliteLayers />
            <SatelliteHover />
            <SatelliteDetails />

        </div>
    );
};

export default Layout;