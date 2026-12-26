import { Check, Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type Language = "es" | "en";

const LANGUAGE_OPTIONS: ReadonlyArray<{
    value: Language;
    labelKey: string;
}> = [
    {
        value: "es",
        labelKey: "layout.language.options.es",
    },
    {
        value: "en",
        labelKey: "layout.language.options.en",
    },
];

export const LanguageSelector = () => {

    const { t: translation, i18n } = useTranslation();

    const currentLanguage: Language = (i18n.resolvedLanguage ?? i18n.language).startsWith("en") ? "en" : "es";
    const ariaLabel = translation("layout.language.aria", {
        language: translation(`layout.language.options.${currentLanguage}`),
    });

    const handleLanguageChange = (language: Language) => {
        if (language !== currentLanguage) {
            void i18n.changeLanguage(language);
        }
    };

    return (
        <DropdownMenu>

            <Tooltip>
                <TooltipTrigger render={<DropdownMenuTrigger render={<Button variant="secondary" size="icon" aria-label={ariaLabel} />} />}>
                    <Languages className="h-4 w-4" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{translation("layout.language.tooltip")}</p>
                </TooltipContent>
            </Tooltip>

            <DropdownMenuContent className="w-40">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{translation("layout.language.label")}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {LANGUAGE_OPTIONS.map(({ value, labelKey }) => {
                        const isSelected = currentLanguage === value;
                        return (
                            <DropdownMenuItem key={value} onClick={() => handleLanguageChange(value)} aria-current={isSelected ? "true" : undefined} className="flex items-center justify-between gap-2 cursor-pointer">
                                <span>{translation(labelKey)}</span>
                                {isSelected && <Check className="h-4 w-4" aria-hidden="true" />}
                            </DropdownMenuItem>
                        );
                    })}
                </DropdownMenuGroup>
            </DropdownMenuContent>

        </DropdownMenu>
    );
};

export default LanguageSelector;