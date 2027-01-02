import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { Marquee } from "@/components/ui/marquee";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    [5, "Pink flower buds with drops of rain"],
    [117, "Beach at sunrise"],
    [95, "Office towers"],
    [25, "A red canna lily among green leaves"],
    [98, "A long table set with glasses"],
] as const;

export function MarqueePicturesDemo(): JSX.Element {
    return (
        <Marquee label="Pictures" speed={30} className="max-w-3xl">
            {PICTURES.map(([number, alt]) => (
                <Image
                    key={number}
                    src={`${URLS.IMAGE_URLS.NATURE}/${number}.webp`}
                    alt={alt}
                    className="aspect-video w-56 rounded-xl object-cover"
                />
            ))}
        </Marquee>
    );
}
