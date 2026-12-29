import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import * as maplibregl from "maplibre-gl"
import { toast } from "@/components/ui/toast"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { HistoryIcon, LoaderCircleIcon, MapPinIcon, SearchIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command"
import { useMap } from "@/contexts/map"
import { loadPlaceHistory, savePlaceToHistory, searchPlaces, type Place } from "@/lib/places"

export const SearchPlaces = () => {

    const { t: translation, i18n } = useTranslation()
    const { map } = useMap()
    const [locating, setLocating] = useState(false)
    const [query, setQuery] = useState("")
    const [suggestions, setSuggestions] = useState<Place[]>([])
    const [history, setHistory] = useState<Place[]>(() => loadPlaceHistory())
    const [open, setOpen] = useState(false)
    const [searching, setSearching] = useState(false)
    const [selected, setSelected] = useState("")
    const markerRef = useRef<maplibregl.Marker | null>(null)

    const showHistory = query.trim().length < 3 && history.length > 0
    const items = showHistory ? history : suggestions

    useEffect(() => {

        const trimmed = query.trim()
        if (trimmed.length < 3) {
            setSuggestions([])
            setSearching(false)
            return
        }

        const controller = new AbortController()
        setSearching(true)

        const timeout = window.setTimeout(() => {
            searchPlaces(trimmed, i18n.resolvedLanguage ?? i18n.language, controller.signal)
                .then((places) => {
                    setSuggestions(places)
                    setSelected("")
                    setOpen(true)
                })
                .catch((error: unknown) => {
                    if (error instanceof DOMException && error.name === "AbortError") return
                    toast.add({ type: "error", title: translation("layout.search.errorTitle"), description: translation("layout.search.errorDescription") })
                })
                .finally(() => setSearching(false))
        }, 400)

        return () => {
            window.clearTimeout(timeout)
            controller.abort()
        }
    }, [query, i18n, translation])

    const goToPlace = (place: Place) => {

        if (!map) return

        markerRef.current?.remove()
        markerRef.current = new maplibregl.Marker({ color: "#e8590c" })
            .setLngLat([place.longitude, place.latitude])
            .addTo(map)

        if (place.boundingBox) {
            map.fitBounds(place.boundingBox, { padding: 64, maxZoom: 14 })
        } else {
            map.flyTo({ center: [place.longitude, place.latitude], zoom: Math.max(map.getZoom(), 12) })
        }

        setHistory(savePlaceToHistory(place))
        setQuery(place.name)
        setOpen(false)
    }

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === "Escape") setOpen(false)
        if (event.key === "ArrowDown" || event.key === "ArrowUp") setOpen(true)
    }

    const handleLocate = () => {

        if (!map || locating) return

        if (!window.isSecureContext || !("geolocation" in navigator)) {
            toast.add({ type: "error", title: translation("layout.search.location.insecureTitle"), description: translation("layout.search.location.insecureDescription") })
            return
        }

        setLocating(true)

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocating(false)
                const { longitude, latitude } = position.coords
                markerRef.current?.remove()
                markerRef.current = new maplibregl.Marker({ color: "#e8590c" })
                    .setLngLat([longitude, latitude])
                    .addTo(map)
                map.flyTo({ center: [longitude, latitude], zoom: Math.max(map.getZoom(), 10) })
            },
            () => {
                setLocating(false)
                toast.add({ type: "error", title: translation("layout.search.location.errorTitle"), description: translation("layout.search.location.errorDescription") })
            },
            { enableHighAccuracy: true, timeout: 10000 },
        )
    }

    return (
        <Command shouldFilter={false} value={selected} onValueChange={setSelected} className="w-full overflow-visible bg-transparent">
            <Popover open={open && (items.length > 0 || (query.trim().length >= 3 && !searching))} onOpenChange={setOpen}>
                
                <PopoverTrigger render={<div className="w-full" onClickCapture={(event) => event.stopPropagation()} />}>
                    <InputGroup>

                        <InputGroupAddon>
                            {searching ? <LoaderCircleIcon className="animate-spin" aria-hidden="true" /> : <SearchIcon aria-hidden="true" />}
                        </InputGroupAddon>

                        <InputGroupInput value={query} onChange={(event) => { setQuery(event.target.value); setOpen(true) }} onFocus={() => setOpen(true)} onKeyDown={handleKeyDown} placeholder={translation("layout.search.placeholder")} aria-label={translation("layout.search.aria")} />

                        <InputGroupAddon align="inline-end">
                            <Tooltip>
                                <TooltipTrigger render={<InputGroupButton size="icon-xs" aria-label={translation("layout.search.location.aria")} onClick={handleLocate} disabled={locating} />}>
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
                </PopoverTrigger>

                <PopoverContent align="start" sideOffset={8} initialFocus={false} finalFocus={false} className="w-(--anchor-width) max-w-[calc(100vw-2rem)] p-1">
                    <CommandList>
                        {items.length === 0 ? (
                            <CommandEmpty>
                                {translation("layout.search.noResults", { query: query.trim() })}
                            </CommandEmpty>
                        ) : (
                            <CommandGroup heading={showHistory ? translation("layout.search.recent") : undefined}>
                                {items.map((place) => (
                                    <CommandItem key={place.id} value={String(place.id)} onSelect={() => goToPlace(place)} className="cursor-pointer items-start gap-2 px-3 py-2.5">
                                        {showHistory
                                            ? <HistoryIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                            : <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
                                        <span className="min-w-0">
                                            <span className="block truncate text-sm font-medium">{place.name}</span>
                                            <span className="block truncate text-xs text-muted-foreground">{place.displayName}</span>
                                        </span>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        )}
                    </CommandList>
                </PopoverContent>
                
            </Popover>
        </Command>
    )
}

export default SearchPlaces
