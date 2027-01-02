import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

export function ImageDefaultDemo(): JSX.Element {
    return (
        <figure className="w-full max-w-2xl space-y-3">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/35.webp`}
                alt="A bee on a white flower"
                className="aspect-video w-full rounded-xl"
                loading="eager"
            />
            <figcaption className="text-center text-sm text-muted-foreground">
                A bee on a white flower, early in the morning.
            </figcaption>
        </figure>
    );
}
