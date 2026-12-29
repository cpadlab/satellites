import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getUrlParam, setUrlParams } from "@/lib/url-state";

export type BasemapType = "minimal" | "satellite" | "topographic" | "night";

const BASEMAP_TYPES: BasemapType[] = ["minimal", "satellite", "topographic", "night"];

interface BasemapContextValue {
    basemap: BasemapType;
    setBasemap: (basemap: BasemapType) => void;
}

const BasemapContext = createContext<BasemapContextValue | null>(null);

export const BasemapProvider = ({ children }: { children: ReactNode }) => {

    const [basemap, setBasemap] = useState<BasemapType>(() => {
        const saved = getUrlParam("map") ?? localStorage.getItem("basemap");
        return BASEMAP_TYPES.includes(saved as BasemapType) ? saved as BasemapType : "minimal";
    });

    useEffect(() => {
        localStorage.setItem("basemap", basemap);
        setUrlParams({ map: basemap });
    }, [basemap]);

    return <BasemapContext.Provider value={{ basemap, setBasemap }}>{children}</BasemapContext.Provider>;
};

export const useBasemap = () => {
    const context = useContext(BasemapContext);
    if (!context) throw new Error("useBasemap must be used within BasemapProvider");
    return context;
};
