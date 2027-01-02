import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const FITS = [
    { fit: "cover", text: "Fills the box and cuts off the sides." },
    { fit: "contain", text: "Shows all of the picture in the box." },
] as const;

export function ImageFitDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {FITS.map(({ fit, text }) => (
                <figure key={fit} className="space-y-3">
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/57.webp`}
                        alt="A path under red trees in autumn"
                        fit={fit}
                        className="aspect-square w-full rounded-xl bg-muted-accent"
                    />
                    <figcaption className="text-sm">
                        <span className="block font-medium">{fit}</span>
                        <span className="text-muted-foreground">{text}</span>
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}
