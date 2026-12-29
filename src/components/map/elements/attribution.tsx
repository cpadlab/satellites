import { useBasemap } from "@/contexts/basemap";

const BASEMAP_ATTRIBUTION = {
    minimal: [{ label: "OpenStreetMap", href: "https://www.openstreetmap.org/copyright" }, { label: "CARTO", href: "https://carto.com/about-carto/" }],
    satellite: [{ label: "Esri", href: "https://www.esri.com/" }, { label: "Maxar", href: "https://www.maxar.com/" }],
    topographic: [{ label: "OpenStreetMap", href: "https://www.openstreetmap.org/copyright" }, { label: "OpenTopoMap", href: "https://opentopomap.org/" }],
    night: [{ label: "NASA Earthdata", href: "https://www.earthdata.nasa.gov/" }],
} as const;

const DATA_ATTRIBUTION = [
    { label: "CelesTrak", href: "https://celestrak.org/" },
    { label: "Nominatim", href: "https://nominatim.openstreetmap.org/" },
];

export const MapAttribution = () => {

    const { basemap } = useBasemap();
    const links = [...BASEMAP_ATTRIBUTION[basemap], ...DATA_ATTRIBUTION];

    return (
        <p className="fixed right-4 bottom-1 z-10 max-w-[calc(100vw-2rem)] text-right text-[10px] leading-tight text-muted-foreground max-md:right-0 max-md:bottom-1 max-md:left-0 max-md:text-center">
            {links.map((link, index) => (
                <span key={link.label}>
                    {index > 0 && " · "}
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="hover:underline">{link.label}</a>
                </span>
            ))}
        </p>
    );
};
