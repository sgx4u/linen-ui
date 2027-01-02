import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { CompareSliderModule } from "@/components/ui/compare-slider-module";
import { Image } from "@/components/ui/image";

const picture = `${URLS.IMAGE_URLS.NATURE}/81.webp`;

export function CompareSliderModuleDemo(): JSX.Element {
    return (
        <CompareSliderModule
            label="Light and dark preview"
            beforeLabel="Light"
            afterLabel="Dark"
            className="max-w-xl"
        >
            <Image
                src={picture}
                alt="A deer by a mountain lake"
                className="aspect-video w-full"
            />
            <Image
                src={picture}
                alt="A deer by a mountain lake, darkened"
                className="aspect-video w-full brightness-50"
            />
        </CompareSliderModule>
    );
}
