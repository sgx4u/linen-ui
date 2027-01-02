import type { JSX } from "react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import { SiteLink } from "@/app/_components/site/SiteLink";

/** Renders the logo, which goes to the first page. */
export function Logo(): JSX.Element {
    return (
        <div className="ms-6 flex h-full items-center gap-2 laptop:ms-0">
            <SiteLink href={URLS.HOME} className="flex items-center gap-2">
                <div className="hidden h-6 w-max shrink-0 mobile:block laptop:h-7">
                    <Image
                        src={IMAGES.LOGO_DARK}
                        className="h-full dark:hidden"
                        alt="Logo"
                        loading="eager"
                    />
                    <Image
                        src={IMAGES.LOGO}
                        className="hidden h-full dark:block"
                        alt="Logo"
                        loading="eager"
                    />
                </div>

                <div className="h-4 w-max shrink-0 laptop:h-4.5">
                    <Image
                        src={IMAGES.LOGO_TEXT_DARK}
                        className="h-full dark:hidden"
                        alt="Linen UI"
                        loading="eager"
                    />
                    <Image
                        src={IMAGES.LOGO_TEXT_LIGHT}
                        className="hidden h-full dark:block"
                        alt="Linen UI"
                        loading="eager"
                    />
                </div>
            </SiteLink>
        </div>
    );
}
