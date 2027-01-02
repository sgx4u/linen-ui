import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

export function ImageGlassDemo(): JSX.Element {
    return (
        <figure className="relative w-full max-w-2xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/130.webp`}
                alt="Mountains covered in snow"
                className="aspect-video w-full rounded-xl"
            />
            <figcaption className="absolute inset-x-3 bottom-3 rounded-md glass p-3 text-sm">
                <p className="font-semibold">Snow on the mountains</p>
                <p>One of the pictures in the docs of linen-ui.</p>
            </figcaption>
        </figure>
    );
}
