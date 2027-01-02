import type { JSX, ReactNode } from "react";

import { Navbar } from "@/app/_components/navigation/Navbar";

type NavbarLayoutPropsType = {
    /** The page. What a reader comes for has the id "content". */
    children: ReactNode;
};

/** Renders a page under the bar with the logo. */
export function NavbarLayout({ children }: NavbarLayoutPropsType): JSX.Element {
    return (
        <div className="grid h-dvh w-full grid-rows-[64px_1fr]">
            <a
                href="#content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-overlay focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
            >
                Skip to content
            </a>
            <Navbar />
            <main className="size-full overflow-auto">{children}</main>
        </div>
    );
}
