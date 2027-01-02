import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";
import { VERSION } from "@/constants/version.constant";

import { SiteLink } from "@/app/_components/site/SiteLink";

/** Renders the version of the library, which goes to the page about versions. */
export function Versions(): JSX.Element {
    return (
        <SiteLink
            href={`${URLS.DOCS}/releases`}
            button="muted-light"
            size="sm"
            aria-label={`Version ${VERSION}, see all releases`}
            className="hidden h-6 min-h-0 rounded-full px-2 py-1 text-xs font-medium tablet:flex"
        >
            {VERSION}
        </SiteLink>
    );
}
