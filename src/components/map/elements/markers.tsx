import { useTranslation } from "react-i18next";
import { MapPinOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useMarkers } from "@/contexts/markers";

export const ClearMarkersButton = () => {

    const { t: translation } = useTranslation();
    const { hasMarkers, clearMarkers } = useMarkers();

    if (!hasMarkers) return null;

    return (
        <AlertDialog>
            
            <Tooltip>
                <TooltipTrigger render={<AlertDialogTrigger render={<Button variant="secondary" size="icon" aria-label={translation("map.markers.aria")} />} />}>
                    <MapPinOffIcon className="h-4 w-4" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{translation("map.markers.tooltip")}</p>
                </TooltipContent>
            </Tooltip>

            <AlertDialogContent size="sm">
                <AlertDialogHeader>
                    <AlertDialogTitle>{translation("map.markers.title")}</AlertDialogTitle>
                    <AlertDialogDescription>{translation("map.markers.description")}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{translation("map.markers.cancel")}</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={clearMarkers}>{translation("map.markers.confirm")}</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>

        </AlertDialog>
    );
};
