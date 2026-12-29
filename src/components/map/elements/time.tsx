import { useTranslation } from "react-i18next";
import { ClockIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTime } from "@/contexts/time";

export const TimeContent = () => {

    const { t: translation, i18n } = useTranslation();
    const { offsetMinutes, setOffsetMinutes, now } = useTime();

    return (
        <div className="w-64 max-w-[calc(100vw-2rem)] p-3">
            <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{translation("map.time.title")}</p>
                <Badge variant="secondary" className="tabular-nums">{offsetMinutes === 0 ? translation("map.time.now") : new Intl.DateTimeFormat(i18n.language, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(now())}</Badge>
            </div>
            <Slider value={[offsetMinutes]} min={-720} max={1440} step={15} onValueChange={(value) => setOffsetMinutes(Array.isArray(value) ? value[0] : value)} aria-label={translation("map.time.aria")} className="my-3" />
            <Button variant="secondary" className="w-full" disabled={offsetMinutes === 0} onClick={() => setOffsetMinutes(0)}>{translation("map.time.reset")}</Button>
        </div>
    );
};

export const TimePanel = () => {

    const { t: translation } = useTranslation();
    const { offsetMinutes } = useTime();
    const hours = offsetMinutes / 60;

    return (
        <Popover>
            
            <Tooltip>
                <TooltipTrigger render={<PopoverTrigger render={<Button variant="secondary" className="relative" aria-label={translation("map.time.aria")} />} />}>
                    <ClockIcon className="h-4 w-4" aria-hidden="true" />
                    {offsetMinutes !== 0 && <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 justify-center px-1 text-[10px] leading-none tabular-nums">{hours > 0 ? `+${hours}h` : `${hours}h`}</Badge>}
                </TooltipTrigger>
                <TooltipContent>
                    <p>{translation("map.time.tooltip")}</p>
                </TooltipContent>
            </Tooltip>

            <PopoverContent align="start" side="top" className="w-auto gap-0 p-0">
                <TimeContent />
            </PopoverContent>

        </Popover>
    );
};
