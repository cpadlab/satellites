import { createStore, get, set } from "idb-keyval";
import type { SatelliteLayer } from "@/contexts/layers";
import { parseSatellites, type Satellite, type SatelliteSource } from "./types";

const CELESTRAK_URL = "https://celestrak.org/NORAD/elements/gp.php";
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

async function fetchLayer(layer: SatelliteLayer): Promise<ReadonlyArray<Satellite>> {

    const group = LAYER_GROUPS[layer];
    const url = `${CELESTRAK_URL}?GROUP=${group}&FORMAT=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`CelesTrak request failed for ${group}: ${response.status}`);
    }

    return parseSatellites(await response.json());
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
