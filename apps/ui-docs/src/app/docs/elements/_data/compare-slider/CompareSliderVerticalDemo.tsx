import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { CompareSlider } from "@/components/ui/compare-slider";
import { Image } from "@/components/ui/image";

const picture = `${URLS.IMAGE_URLS.NATURE}/32.webp`;

export function CompareSliderVerticalDemo(): JSX.Element {
    return (
        <CompareSlider
            orientation="vertical"
            label="Sharp and blurred"
            before={
                <Image
                    src={picture}
                    alt="Cherry blossom"
                    className="aspect-4/5 w-full"
                />
            }
            after={
                <Image
                    src={picture}
                    alt="Cherry blossom, blurred"
                    className="aspect-4/5 w-full scale-105 blur-sm"
                />
            }
            beforeLabel="Sharp"
            afterLabel="Blurred"
            className="max-w-xs"
        />
    );
}
