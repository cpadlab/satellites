import type { ReactNode } from "react";
import ThemeSelector from "./elements/selectors/theme";
import LanguageSelector from "./elements/selectors/language";

interface LayoutProps {
    children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
    return (
        <div className="min-h-dvh max-h-dvh h-dvh overflow-hidden">

            <div className="fixed top-4 right-4 flex gap-2">
                <ThemeSelector />
                <LanguageSelector />
            </div>
            
            {children}

        </div>
    );
};

export default Layout;