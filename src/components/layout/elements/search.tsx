import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "@/components/ui/toast"
import * as maplibregl from "maplibre-gl"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { LoaderCircleIcon, MapPinIcon, SearchIcon } from "lucide-react"
import { useMap } from "@/contexts/map"

export const SearchPlaces = () => {

    const { t: translation } = useTranslation()
    const { map } = useMap()
    const [locating, setLocating] = useState(false)
    const markerRef = useRef<maplibregl.Marker | null>(null)

    const handleLocate = () => {

        if (!map || locating) return

        if (!window.isSecureContext || !("geolocation" in navigator)) {
            toast.add({
                type: "error",
                title: translation("layout.search.location.insecureTitle"),
                description: translation("layout.search.location.insecureDescription"),
            })
            return
        }

        setLocating(true)

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocating(false)
                const { longitude, latitude } = position.coords
                markerRef.current?.remove()
                markerRef.current = new maplibregl.Marker({ color: "#e8590c" }).setLngLat([longitude, latitude]).addTo(map)
                map.flyTo({ center: [longitude, latitude], zoom: Math.max(map.getZoom(), 10) })
            },
            () => {
                setLocating(false)
                toast.add({ type: "error", title: translation("layout.search.location.errorTitle"),
                    description: translation("layout.search.location.errorDescription"),
                })
            },
            { enableHighAccuracy: true, timeout: 10000 },
        )
        
    }

    return (
        <InputGroup>

            <InputGroupAddon>
                <SearchIcon aria-hidden="true" />
            </InputGroupAddon>

            <InputGroupInput placeholder={translation("layout.search.placeholder")} aria-label={translation("layout.search.aria")} />

            <InputGroupAddon align="inline-end">
                <Tooltip>
                    <TooltipTrigger
                        render={<InputGroupButton size="icon-xs" aria-label={translation("layout.search.location.aria")} onClick={handleLocate} disabled={locating} />}>
                        {locating
                            ? <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
                            : <MapPinIcon aria-hidden="true" />}
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{translation("layout.search.location.tooltip")}</p>
                    </TooltipContent>
                </Tooltip>
            </InputGroupAddon>

        </InputGroup>
    )
}

export default SearchPlaces
