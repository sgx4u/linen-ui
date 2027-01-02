import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { TextAnimate } from "@/components/ui/text-animate";
import { URLS } from "@/constants/url.constant";

export function TextAnimatePictureDemo(): JSX.Element {
    return (
        <figure className="relative w-full max-w-2xl overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/10.webp`}
                alt="Fog over a pine forest"
                className="aspect-video w-full object-cover"
            />
            <figcaption className="absolute inset-0 flex items-end bg-linear-to-t from-dark to-transparent p-6 text-2xl font-semibold text-light mobile:text-4xl">
                <TextAnimate
                    effect="rise"
                    speed={140}
                    pause={3000}
                    text={[
                        "Morning over the forest",
                        "The fog lifts slowly",
                        "And the path is clear",
                    ]}
                />
            </figcaption>
        </figure>
    );
}
