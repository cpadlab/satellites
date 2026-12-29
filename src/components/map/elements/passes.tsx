import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LoaderCircleIcon, RadarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useSatellites } from "@/contexts/satellites";
import { findPasses, type SatellitePass } from "@/lib/satellites/passes";

interface PassesPanelProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    hideTrigger?: boolean;
}

export const PassesPanel = ({ open, onOpenChange, hideTrigger }: PassesPanelProps = {}) => {

    const { t: translation, i18n } = useTranslation();
    const { layers } = useSatellites();
    const [passes, setPasses] = useState<SatellitePass[] | null>(null);
    const [loading, setLoading] = useState(false);

    const calculate = () => {
        setLoading(true);
        setPasses(null);
        navigator.geolocation.getCurrentPosition(async (position) => {
            const satellites = [...(layers.stations?.satellites ?? []), ...(layers.visual?.satellites ?? [])];
            const unique = [...new Map(satellites.map((satellite) => [satellite.NORAD_CAT_ID, satellite])).values()];
            setPasses(await findPasses(unique, position.coords.latitude, position.coords.longitude));
            setLoading(false);
        }, () => {
            setLoading(false);
            toast.add({ type: "error", title: translation("map.passes.errorTitle"), description: translation("map.passes.errorDescription") });
        }, { enableHighAccuracy: true, timeout: 10000 });
    };

    const formatTime = (date: Date) => new Intl.DateTimeFormat(i18n.language, { hour: "2-digit", minute: "2-digit" }).format(date);
    const formatDay = (date: Date) => new Intl.DateTimeFormat(i18n.language, { weekday: "short", day: "2-digit", month: "short" }).format(date);

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => { onOpenChange?.(nextOpen); if (nextOpen) calculate(); }}>
            
            
            {!hideTrigger && (
                <Tooltip>
                    <TooltipTrigger render={<DialogTrigger render={<Button variant="secondary" size="icon" aria-label={translation("map.passes.aria")} />} />}>
                        <RadarIcon className="h-4 w-4" aria-hidden="true" />
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{translation("map.passes.tooltip")}</p>
                    </TooltipContent>
                </Tooltip>
            )}

            <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md">
                
                <DialogHeader>
                    <DialogTitle>{translation("map.passes.title")}</DialogTitle>
                    <DialogDescription>{translation("map.passes.description")}</DialogDescription>
                </DialogHeader>

                <div className="max-h-[60dvh] overflow-y-auto">
                    {loading && <p className="flex items-center gap-2 py-4 text-sm text-muted-foreground"><LoaderCircleIcon className="h-4 w-4 animate-spin" aria-hidden="true" />{translation("map.passes.loading")}</p>}
                    {!loading && (!passes || passes.length === 0) && <p className="py-4 text-sm text-muted-foreground">{translation("map.passes.empty")}</p>}
                    {!loading && passes?.map((pass) => (
                        <div key={`${pass.satellite.NORAD_CAT_ID}-${pass.start.getTime()}`} className="flex items-baseline justify-between gap-4 border-b py-2 text-sm last:border-b-0">
                            <div className="min-w-0">
                                <p className="truncate font-medium">{pass.satellite.OBJECT_NAME}</p>
                                <p className="text-xs text-muted-foreground">{translation("map.passes.maxElevation", { degrees: Math.round(pass.maxElevationDegrees) })}</p>
                            </div>
                            <div className="shrink-0 text-right tabular-nums">
                                <p className="font-medium">{formatTime(pass.start)} – {formatTime(pass.end)}</p>
                                <p className="text-xs text-muted-foreground">{formatDay(pass.start)}</p>
                            </div>
                        </div>
                    ))}
                </div>

            </DialogContent>

        </Dialog>
    );
};
