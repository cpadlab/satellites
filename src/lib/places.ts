export interface Place {
    id: number;
    name: string;
    displayName: string;
    latitude: number;
    longitude: number;
    boundingBox: [number, number, number, number] | null;
}

interface NominatimResult {
    place_id: number;
    name?: string;
    display_name: string;
    lat: string;
    lon: string;
    boundingbox?: [string, string, string, string];
}

const HISTORY_KEY = "place-search-history";
const MAX_HISTORY = 5;

export const loadPlaceHistory = (): Place[] => {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((item): item is Place =>
            typeof item === "object" && item !== null &&
            typeof (item as Place).displayName === "string" &&
            Number.isFinite((item as Place).latitude) &&
            Number.isFinite((item as Place).longitude),
        ).slice(0, MAX_HISTORY);
    } catch {
        return [];
    }
};

export const savePlaceToHistory = (place: Place): Place[] => {
    const history = [place, ...loadPlaceHistory().filter((item) => item.id !== place.id)].slice(0, MAX_HISTORY);
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
        return history;
    }
    return history;
};

export const searchPlaces = async (query: string, language: string, signal: AbortSignal): Promise<Place[]> => {

    const params = new URLSearchParams({
        q: query,
        format: "jsonv2",
        limit: "5",
        "accept-language": language,
    });

    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal });
    if (!response.ok) throw new Error(`Nominatim ${response.status}`);

    const results = (await response.json()) as NominatimResult[];

    return results.map((result) => ({
        id: result.place_id,
        name: result.name || result.display_name.split(",")[0],
        displayName: result.display_name,
        latitude: Number(result.lat),
        longitude: Number(result.lon),
        boundingBox: result.boundingbox
            ? [Number(result.boundingbox[2]), Number(result.boundingbox[0]), Number(result.boundingbox[3]), Number(result.boundingbox[1])] as [number, number, number, number]
            : null,
    })).filter((place) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
};
