import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { CompareSlider } from "@/components/ui/compare-slider";
import { Image } from "@/components/ui/image";

const picture = `${URLS.IMAGE_URLS.NATURE}/18.webp`;

export function CompareSliderRtlDemo(): JSX.Element {
    return (
        <CompareSlider
            dir="rtl"
            lang="ar"
            label="قبل وبعد"
            before={
                <Image
                    src={picture}
                    alt="أوراق خضراء بألوان دافئة"
                    className="aspect-video w-full sepia"
                />
            }
            after={
                <Image
                    src={picture}
                    alt="أوراق خضراء"
                    className="aspect-video w-full"
                />
            }
            beforeLabel="قبل"
            afterLabel="بعد"
            className="max-w-sm"
        />
    );
}
