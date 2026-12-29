import { createStore, get, set } from "idb-keyval";
import type { SatelliteLayer } from "@/contexts/layers";
import { parseSatellites, type Satellite, type SatelliteSource } from "./types";

const CELESTRAK_URL = "https://celestrak.org/NORAD/elements/gp.php";
const CELESTRAK_SUPPLEMENTAL_URL = "https://celestrak.org/NORAD/elements/supplemental/sup-gp.php";
const CACHE_TTL_MS = 2 * 60 * 60 * 1000;

const LAYER_GROUPS: Record<SatelliteLayer, string> = {
    stations: "stations",
    starlink: "starlink",
    visual: "visual",
    weather: "weather",
    navigation: "gnss",
};

interface CachedLayer {
    fetchedAt: number;
    satellites: ReadonlyArray<Satellite>;
}

const store = createStore("satellites", "celestrak-cache");

function isCachedLayer(value: unknown): value is CachedLayer {
    if (typeof value !== "object" || value === null) return false;
    const record = value as Record<string, unknown>;
    return typeof record.fetchedAt === "number" && Array.isArray(record.satellites);
}

const SUPPLEMENTAL_FILES: Partial<Record<SatelliteLayer, string>> = {
    starlink: "starlink",
};

async function fetchSatellites(url: string): Promise<ReadonlyArray<Satellite>> {

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`CelesTrak request failed: ${response.status}`);
    }

    return parseSatellites(await response.json());
}

async function fetchLayer(layer: SatelliteLayer): Promise<ReadonlyArray<Satellite>> {

    const group = LAYER_GROUPS[layer];

    try {
        return await fetchSatellites(`${CELESTRAK_URL}?GROUP=${group}&FORMAT=json`);
    } catch (error) {
        const supplemental = SUPPLEMENTAL_FILES[layer];
        if (!supplemental) throw error;
        return fetchSatellites(`${CELESTRAK_SUPPLEMENTAL_URL}?FILE=${supplemental}&FORMAT=json`);
    }
}

export const apiSatelliteSource: SatelliteSource = {
    async getLayer(layer) {

        const cached: unknown = await get(layer, store).catch(() => undefined);

        if (isCachedLayer(cached) && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
            return parseSatellites(cached.satellites);
        }

        try {
            const satellites = await fetchLayer(layer);
            await set(layer, { fetchedAt: Date.now(), satellites } satisfies CachedLayer, store).catch(() => undefined);
            return satellites;
        } catch (error) {
            if (isCachedLayer(cached)) {
                return parseSatellites(cached.satellites);
            }
            throw error;
        }
        
    },
};
