import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import { MinusIcon, PlusIcon } from "lucide-react"
import { Slider } from "@/components/ui/slider"
import { useMap } from "@/contexts/map"

export const MapControls = () => {

    const { t: translation } = useTranslation()
    const { map } = useMap()
    const [zoom, setZoom] = useState(3)

    useEffect(() => {
        
        if (!map) return
        
        const handleZoom = () => setZoom(Math.round(map.getZoom()))
        handleZoom()
        map.on("zoom", handleZoom)

        return () => {
            map.off("zoom", handleZoom)
        }
        
    }, [map])

    const handleZoomChange = (value: number | readonly number[]) => {
        const next = Array.isArray(value) ? value[0] : value
        setZoom(next)
        map?.easeTo({ zoom: next })
    }

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10 items-center">

            <Tooltip>
                <TooltipTrigger render={<Button variant="secondary" size="icon" aria-label={translation("map.controls.zoomOut.aria")} onClick={() => map?.zoomOut()} />}>
                    <MinusIcon aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{translation("map.controls.zoomOut.tooltip")}</p>
                </TooltipContent>
            </Tooltip>

            <div className="min-w-0 w-50 flex">
                <Slider className="flex-1" value={[zoom]} min={0} max={22} step={1} onValueChange={handleZoomChange} aria-label={translation("map.controls.zoom.aria")} />
            </div>

            <Tooltip>
                <TooltipTrigger render={<Button variant="secondary" size="icon" aria-label={translation("map.controls.zoomIn.aria")} onClick={() => map?.zoomIn()} />}>
                    <PlusIcon aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{translation("map.controls.zoomIn.tooltip")}</p>
                </TooltipContent>
            </Tooltip>

        </div>
    )
}
