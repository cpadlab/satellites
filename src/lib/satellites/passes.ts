import { ecfToLookAngles, eciToEcf, gstime, json2satrec, propagate, degreesToRadians } from "satellite.js";
import type { Satellite } from "./types";

export interface SatellitePass {
    satellite: Satellite;
    start: Date;
    peak: Date;
    end: Date;
    maxElevationDegrees: number;
}

export async function findPasses(satellites: ReadonlyArray<Satellite>, latitude: number, longitude: number, hours = 24): Promise<SatellitePass[]> {

    const observer = { latitude: degreesToRadians(latitude), longitude: degreesToRadians(longitude), height: 0 };
    const startTime = Date.now();
    const stepMs = 60000;
    const steps = hours * 60;
    const passes: SatellitePass[] = [];

    for (const satellite of satellites) {

        const satrec = json2satrec({ ...satellite });
        let current: { start: Date; peak: Date; maxElevation: number } | null = null;

        for (let step = 0; step <= steps; step++) {
            const date = new Date(startTime + step * stepMs);
            const result = propagate(satrec, date);
            if (!result || typeof result.position === "boolean") continue;
            const ecf = eciToEcf(result.position, gstime(date));
            const look = ecfToLookAngles(observer, ecf);
            const elevation = look.elevation * 180 / Math.PI;

            if (elevation >= 10) {
                if (!current) current = { start: date, peak: date, maxElevation: elevation };
                else if (elevation > current.maxElevation) { current.peak = date; current.maxElevation = elevation; }
            } else if (current) {
                passes.push({ satellite, start: current.start, peak: current.peak, end: date, maxElevationDegrees: current.maxElevation });
                current = null;
            }
        }

        if (current) passes.push({ satellite, start: current.start, peak: current.peak, end: new Date(startTime + steps * stepMs), maxElevationDegrees: current.maxElevation });
        await new Promise((resolve) => setTimeout(resolve, 0));
    }

    return passes.sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, 20);
}
