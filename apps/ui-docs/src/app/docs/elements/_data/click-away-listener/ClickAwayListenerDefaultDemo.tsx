"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { ClickAwayListener } from "@/components/ui/click-away-listener";
import { Image } from "@/components/ui/image";

const pictures = [
    { name: "23", alt: "Purple lilac in bloom" },
    { name: "143", alt: "White petals above pink ones" },
    { name: "98", alt: "A long table set with glasses" },
];

/** The corners of the frame around the selected picture. */
const corners = [
    "-start-1.5 -top-1.5",
    "-end-1.5 -top-1.5",
    "-start-1.5 -bottom-1.5",
    "-end-1.5 -bottom-1.5",
];

export function ClickAwayListenerDefaultDemo(): JSX.Element {
    const [selected, setSelected] = useState<string | null>("143");

    return (
        <div className="grid w-full max-w-xl grid-cols-3 gap-4">
            {pictures.map((picture) => (
                <div key={picture.name} className="relative">
                    <button
                        type="button"
                        aria-pressed={selected === picture.name}
                        className="block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        onClick={() => setSelected(picture.name)}
                    >
                        <AspectRatio ratio="portrait">
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                                alt={picture.alt}
                            />
                        </AspectRatio>
                    </button>
                    {selected === picture.name && (
                        <ClickAwayListener
                            onClickAway={() => setSelected(null)}
                        >
                            <div className="absolute inset-0 outline-2 outline-tone-2">
                                {corners.map((corner) => (
                                    <span
                                        key={corner}
                                        className={cn(
                                            "absolute size-3 border-2 border-tone-2 bg-light",
                                            corner,
                                        )}
                                    />
                                ))}
                            </div>
                        </ClickAwayListener>
                    )}
                </div>
            ))}
        </div>
    );
}
