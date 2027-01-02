import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

export function ImageShapesDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl grid-cols-2 gap-4 tablet:grid-cols-4">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/136.webp`}
                alt="A white fingerprint on black"
                className="aspect-square w-full rounded-full"
            />
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/137.webp`}
                alt="White bougainvillea"
                className="aspect-square w-full rounded-2xl"
            />
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/36.webp`}
                alt="Flowers in a vase"
                className="aspect-square w-full rounded-t-[8rem] rounded-b-2xl"
            />
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/87.webp`}
                alt="Marble in cream and gold"
                className="aspect-square w-full rounded-ss-[40%] rounded-ee-[40%]"
            />
        </div>
    );
}
