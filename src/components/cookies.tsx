import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initAnalytics } from "@/lib/firebase/config";

const COOKIE_CONSENT_KEY = "cookie_consent";
export const COOKIE_POLICY_URL = "https://cpadlab.github.io/cookies";

type GtagFn = (...args: unknown[]) => void;

const updateGoogleConsent = (granted: boolean) => {
    if (typeof window !== "undefined" && typeof (window as unknown as { gtag?: GtagFn }).gtag === "function") {
        (window as unknown as { gtag: GtagFn }).gtag("consent", "update", {
            analytics_storage: granted ? "granted" : "denied",
            ad_storage: granted ? "granted" : "denied",
            ad_user_data: granted ? "granted" : "denied",
            ad_personalization: granted ? "granted" : "denied",
        });
    }
};

export const CookieBanner = () => {

    const { t: translation } = useTranslation();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {

        let timer: ReturnType<typeof setTimeout> | undefined;

        try {
            const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
            if (consent === "accepted") {
                updateGoogleConsent(true);
                void initAnalytics();
            } else if (!consent) {
                timer = setTimeout(() => {
                    setIsVisible(true);
                }, 800);
            }
        } catch {}

        const handleOpenSettings = () => {
            setIsVisible(true);
        };

        window.addEventListener("open-cookie-settings", handleOpenSettings);
        return () => {
            if (timer) clearTimeout(timer);
            window.removeEventListener("open-cookie-settings", handleOpenSettings);
        };

    }, []);

    const handleAccept = () => {

        try {
            localStorage.setItem(COOKIE_CONSENT_KEY, "accepted");
        } catch {}

        updateGoogleConsent(true);
        void initAnalytics();
        setIsVisible(false);
    };

    const handleDecline = () => {
        try {
            localStorage.setItem(COOKIE_CONSENT_KEY, "declined");
        } catch {}
        updateGoogleConsent(false);
        setIsVisible(false);
    };

    if (!isVisible) {
        return null;
    }

    return (
        <aside aria-label={translation("cookies.banner.ariaLabel")} className="fixed right-4 bottom-16 left-4 z-40 space-y-3 rounded-2xl border border-border bg-popover/95 p-4 text-popover-foreground shadow-lg backdrop-blur-md md:left-auto md:max-w-sm">
            
            <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold">{translation("cookies.banner.title")}</h2>
                    <Badge variant="secondary">{translation("cookies.banner.badge")}</Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{translation("cookies.banner.description")}</p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
                <a href={COOKIE_POLICY_URL} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground">
                    {translation("cookies.banner.policyLink")}
                </a>
                <div className="flex items-center gap-2">
                    <Button type="button" variant="secondary" size="xs" onClick={handleDecline}>
                        {translation("cookies.banner.decline")}
                    </Button>
                    <Button type="button" size="xs" onClick={handleAccept}>
                        {translation("cookies.banner.accept")}
                    </Button>
                </div>
            </div>

        </aside>
    );
};
