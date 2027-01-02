import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { CompareSlider } from "@/components/ui/compare-slider";
import { Image } from "@/components/ui/image";

const picture = `${URLS.IMAGE_URLS.NATURE}/56.webp`;

export function CompareSliderDefaultDemo(): JSX.Element {
    return (
        <CompareSlider
            label="Grayscale and color"
            before={
                <Image
                    src={picture}
                    alt="A snowy mountain and lake in grayscale"
                    loading="eager"
                    className="aspect-video w-full grayscale"
                />
            }
            after={
                <Image
                    src={picture}
                    alt="A snowy mountain and lake in color"
                    loading="eager"
                    className="aspect-video w-full"
                />
            }
            beforeLabel="Grayscale"
            afterLabel="Color"
            className="max-w-xl"
        />
    );
}
