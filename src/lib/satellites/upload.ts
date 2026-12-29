import { createStore, del, get, set } from "idb-keyval";
import type { SatelliteLayer } from "@/contexts/layers";
import { parseSatellites, type LayerData, type Satellite, type SatelliteSource } from "./types";

const ALL_LAYERS: ReadonlyArray<SatelliteLayer> = ["stations", "starlink", "visual", "weather", "navigation"];

export type UploadData = Partial<Record<SatelliteLayer, ReadonlyArray<Satellite>>>;

export interface UploadMeta {
    fileName: string;
    fileSize: number;
    uploadedAt: number;
    layers: Partial<Record<SatelliteLayer, number>>;
}

const store = createStore("satellites", "celestrak-cache");
const DATA_KEY = "upload:data";
const META_KEY = "upload:meta";

export function parseUpload(value: unknown): UploadData {

    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new Error("invalid-format");
    }

    const record = value as Record<string, unknown>;
    const data: UploadData = {};

    for (const layer of ALL_LAYERS) {
        if (layer in record) {
            data[layer] = parseSatellites(record[layer]);
        }
    }

    if (Object.keys(data).length === 0) {
        throw new Error("no-layers");
    }

    return data;
}

export async function saveUpload(file: File): Promise<UploadMeta> {

    const text = await file.text();
    let parsed: unknown;

    try {
        parsed = JSON.parse(text);
    } catch {
        throw new Error("invalid-json");
    }

    const data = parseUpload(parsed);
    const meta: UploadMeta = {
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: Date.now(),
        layers: Object.fromEntries(
            Object.entries(data).map(([layer, satellites]) => [layer, satellites.length]),
        ),
    };

    await set(DATA_KEY, data, store);
    await set(META_KEY, meta, store);

    return meta;
}

export async function loadUploadMeta(): Promise<UploadMeta | null> {
    
    const meta: unknown = await get(META_KEY, store).catch(() => undefined);
    if (typeof meta !== "object" || meta === null) return null;
    
    const record = meta as Record<string, unknown>;
    if (typeof record.fileName !== "string" || typeof record.uploadedAt !== "number") return null;
    
    return meta as UploadMeta;

}

export async function removeUpload(): Promise<void> {
    await del(DATA_KEY, store).catch(() => undefined);
    await del(META_KEY, store).catch(() => undefined);
}

export const uploadSatelliteSource: SatelliteSource = {
    async getLayer(layer): Promise<LayerData> {

        const [data, meta] = await Promise.all([
            get(DATA_KEY, store).catch(() => undefined),
            loadUploadMeta(),
        ]);

        const parsed = parseUpload(data);
        const satellites = parsed[layer];

        if (!satellites) {
            throw new Error("layer-not-in-upload");
        }

        const uploadedAt = meta?.uploadedAt ?? Date.now();

        return {
            satellites,
            cachedAt: new Date(uploadedAt),
            nextRefreshAt: new Date(uploadedAt),
            fromCache: true,
            origin: "upload",
        };
    },
};
