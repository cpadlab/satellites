import { useTranslation } from "react-i18next"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { MapPinIcon, SearchIcon } from "lucide-react"

export const SearchPlaces = () => {

    const { t: translation } = useTranslation()

    return (
        <InputGroup>

            <InputGroupAddon>
                <SearchIcon aria-hidden="true" />
            </InputGroupAddon>

            <InputGroupInput placeholder={translation("layout.search.placeholder")} aria-label={translation("layout.search.aria")} />

            <InputGroupAddon align="inline-end">
                <Tooltip>
                    <TooltipTrigger
                        render={<InputGroupButton size="icon-xs" aria-label={translation("layout.search.location.aria")} />}>
                        <MapPinIcon aria-hidden="true" />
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