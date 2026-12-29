import type { SatelliteLayer } from "@/contexts/layers";

export interface Satellite {
    OBJECT_NAME: string;
    OBJECT_ID: string;
    EPOCH: string;
    MEAN_MOTION: number;
    ECCENTRICITY: number;
    INCLINATION: number;
    RA_OF_ASC_NODE: number;
    ARG_OF_PERICENTER: number;
    MEAN_ANOMALY: number;
    EPHEMERIS_TYPE: 0;
    CLASSIFICATION_TYPE: "U" | "C";
    NORAD_CAT_ID: number;
    ELEMENT_SET_NO: number;
    REV_AT_EPOCH: number;
    BSTAR: number;
    MEAN_MOTION_DOT: number;
    MEAN_MOTION_DDOT: number;
}

export interface LayerData {
    satellites: ReadonlyArray<Satellite>;
    cachedAt: Date;
    nextRefreshAt: Date;
    fromCache: boolean;
    origin: "api" | "cache" | "upload";
}

export interface SatelliteSource {
    getLayer: (layer: SatelliteLayer) => Promise<LayerData>;
}

const STRING_FIELDS: ReadonlyArray<keyof Satellite> = [
    "OBJECT_NAME",
    "OBJECT_ID",
    "EPOCH",
];

const NUMBER_FIELDS: ReadonlyArray<keyof Satellite> = [
    "MEAN_MOTION",
    "ECCENTRICITY",
    "INCLINATION",
    "RA_OF_ASC_NODE",
    "ARG_OF_PERICENTER",
    "MEAN_ANOMALY",
    "NORAD_CAT_ID",
    "ELEMENT_SET_NO",
    "REV_AT_EPOCH",
    "BSTAR",
    "MEAN_MOTION_DOT",
    "MEAN_MOTION_DDOT",
];

export function isSatellite(value: unknown): value is Satellite {

    if (typeof value !== "object" || value === null) return false;

    const record = value as Record<string, unknown>;

    for (const field of STRING_FIELDS) {
        if (typeof record[field] !== "string" || record[field].length === 0) return false;
    }

    for (const field of NUMBER_FIELDS) {
        if (typeof record[field] !== "number" || !Number.isFinite(record[field])) return false;
    }

    if (record.EPHEMERIS_TYPE !== 0) return false;
    if (record.CLASSIFICATION_TYPE !== "U" && record.CLASSIFICATION_TYPE !== "C") return false;

    return !Number.isNaN(Date.parse(record.EPOCH as string));
}

export function parseSatellites(value: unknown): ReadonlyArray<Satellite> {

    if (!Array.isArray(value)) {
        throw new Error("Satellite data must be a JSON array");
    }

    const satellites = value.filter(isSatellite);

    if (satellites.length === 0) {
        throw new Error("Satellite data contains no valid satellites");
    }

    return satellites;
}
