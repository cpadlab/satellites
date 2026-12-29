import { degreesLat, degreesLong, eciToGeodetic, gstime, json2satrec, propagate, type SatRec } from "satellite.js";
import type { Satellite } from "./types";

export interface SatellitePosition {
    satellite: Satellite;
    longitude: number;
    latitude: number;
    altitudeKm: number;
}

const satrecCache = new WeakMap<Satellite, SatRec>();

function getSatrec(satellite: Satellite): SatRec {
    
    let satrec = satrecCache.get(satellite);
    
    if (!satrec) {
        satrec = json2satrec({ ...satellite });
        satrecCache.set(satellite, satrec);
    }
    
    return satrec;

}

export function propagateSatellites(
    satellites: ReadonlyArray<Satellite>,
    date: Date,
): ReadonlyArray<SatellitePosition> {

    const gmst = gstime(date);
    const positions: SatellitePosition[] = [];

    for (const satellite of satellites) {

        const result = propagate(getSatrec(satellite), date);
        if (!result || typeof result.position === "boolean") continue;

        const geodetic = eciToGeodetic(result.position, gmst);

        positions.push({
            satellite,
            longitude: degreesLong(geodetic.longitude),
            latitude: degreesLat(geodetic.latitude),
            altitudeKm: geodetic.height,
        });
        
    }

    return positions;
}

export function positionsToGeoJSON(
    positions: ReadonlyArray<SatellitePosition>,
) {
    return {
        type: "FeatureCollection",
        features: positions.map(({ satellite, longitude, latitude, altitudeKm }) => ({
            type: "Feature",
            geometry: {
                type: "Point",
                coordinates: [longitude, latitude],
            },
            properties: {
                name: satellite.OBJECT_NAME,
                noradId: satellite.NORAD_CAT_ID,
                altitudeKm,
            },
        })),
    };
}
