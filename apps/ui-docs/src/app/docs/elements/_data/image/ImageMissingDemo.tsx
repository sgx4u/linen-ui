"use client";

import { type JSX, useState } from "react";
import { ImageOffIcon } from "lucide-react";

import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const COVERS = [
    {
        title: "A calm first page",
        alt: "Soft green leaves on a branch",
        src: `${URLS.IMAGE_URLS.NATURE}/18.webp`,
    },
    // This is not a picture, so it fails to load.
    { title: "Colors at night", alt: "A dark sky", src: "data:image/webp," },
];

export function ImageMissingDemo(): JSX.Element {
    return (
        <ul className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {COVERS.map(({ title, alt, src }) => (
                <li key={title} className="space-y-3">
                    <Cover src={src} alt={alt} />
                    <p className="text-sm font-medium">{title}</p>
                </li>
            ))}
        </ul>
    );
}

function Cover({ src, alt }: { src: string; alt: string }): JSX.Element {
    const [hasFailed, setHasFailed] = useState(false);

    if (hasFailed) {
        return (
            <div className="flex aspect-video flex-col items-center justify-center gap-1.5 rounded-xl bg-muted-accent text-sm text-muted-foreground">
                <ImageOffIcon className="size-6" aria-hidden="true" />
                No picture yet
            </div>
        );
    }

    return (
        <Image
            src={src}
            alt={alt}
            className="aspect-video w-full rounded-xl"
            onError={() => setHasFailed(true)}
        />
    );
}
