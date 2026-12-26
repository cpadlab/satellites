import { Check, Laptop, Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTheme, type Theme } from "@/contexts/theme";

const THEME_OPTIONS: ReadonlyArray<{
    value: Theme;
    labelKey: string;
    Icon: typeof Sun;
}> = [
    {
        value: "light",
        labelKey: "layout.theme.options.light",
        Icon: Sun,
    },
    {
        value: "dark",
        labelKey: "layout.theme.options.dark",
        Icon: Moon,
    },
    {
        value: "system",
        labelKey: "layout.theme.options.system",
        Icon: Laptop,
    },
];

export const ThemeSelector = () => {
    
    const { theme, resolvedTheme, setTheme } = useTheme();
    const { t: translation } = useTranslation();

    const TriggerIcon = resolvedTheme === "dark" ? Moon : Sun;
    const ariaLabel = translation("layout.theme.aria", {
        theme: translation(`layout.theme.options.${theme}`),
    });

    return (
        <DropdownMenu>
            
            <Tooltip>
                <TooltipTrigger render={<DropdownMenuTrigger render={<Button variant="secondary" size="icon" aria-label={ariaLabel} />} />}>
                    <TriggerIcon className="h-4 w-4" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{translation("layout.theme.tooltip")}</p>
                </TooltipContent>
            </Tooltip>

            <DropdownMenuContent className="w-40">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{translation("layout.theme.label")}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {THEME_OPTIONS.map(({ value, labelKey, Icon }) => {
                        const isSelected = theme === value;
                        return (
                            <DropdownMenuItem key={value} onClick={() => setTheme(value)} aria-current={isSelected ? "true" : undefined} className="flex items-center justify-between gap-2 cursor-pointer">
                                <span className="flex items-center gap-2">
                                    <Icon className="h-4 w-4" aria-hidden="true" />
                                    <span>{translation(labelKey)}</span>
                                </span>
                                {isSelected && <Check className="h-4 w-4" aria-hidden="true" />}
                            </DropdownMenuItem>
                        );
                    })}
                </DropdownMenuGroup>
            </DropdownMenuContent>

        </DropdownMenu>
    );
};

export default ThemeSelector;