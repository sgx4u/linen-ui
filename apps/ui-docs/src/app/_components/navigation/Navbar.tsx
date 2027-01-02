import type { JSX } from "react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { Separator } from "@/components/ui/separator";

import { SearchTrigger } from "@/app/_components/search/SearchTrigger";
import { ThemeSwitcher } from "../ThemeSwitcher";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { Versions } from "./Versions";

/** Renders the bar at the top of the documentation. */
export function Navbar(): JSX.Element {
    return (
        <header className="flex size-full shrink-0 items-center justify-center gap-4 border-b bg-background px-4 py-1.5">
            <Logo />
            <Versions />

            <SearchTrigger className="ms-auto hidden h-9 w-52 items-center justify-between rounded-full tablet:flex" />

            <NavLinks />

            <Separator
                orientation="vertical"
                className="hidden h-5 min-h-0 self-center tablet:block"
                decorative
            />
            <ThemeSwitcher className="ms-auto tablet:ms-0" />

            <Separator
                orientation="vertical"
                className="h-5 min-h-0 self-center"
                decorative
            />
            <SiteLink
                href={URLS.LINEN_UI_GITHUB}
                aria-label="GitHub"
                button="ghost"
                size="icon-sm"
                className="font-semibold text-muted-foreground hover:text-foreground"
            >
                <Image
                    src={IMAGES.ICON.GITHUB}
                    alt=""
                    className="size-5 dark:invert"
                />
            </SiteLink>
        </header>
    );
}
