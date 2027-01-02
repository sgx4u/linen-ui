"use client";

import { type JSX, useState } from "react";
import { Maximize2Icon, XIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Backdrop } from "@/components/ui/backdrop";
import { Button } from "@/components/ui/button";
import { FocusTrap } from "@/components/ui/focus-trap";
import { Image } from "@/components/ui/image";

const PICTURE = {
    src: `${URLS.IMAGE_URLS.NATURE}/39.webp`,
    alt: "A white rose in the morning light",
};

export function BackdropDefaultDemo(): JSX.Element {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                aria-label="Enlarge the picture"
                className="group relative aspect-video w-full max-w-sm cursor-pointer overflow-hidden rounded-xl"
                onClick={() => setOpen(true)}
            >
                <Image
                    {...PICTURE}
                    loading="eager"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                />
                <span className="absolute end-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-light text-dark">
                    <Maximize2Icon aria-hidden="true" className="size-4" />
                </span>
            </button>

            {/* The trap makes the rest of the page inert, so the Backdrop is in it. */}
            <FocusTrap
                active={open}
                onKeyDown={(event) => {
                    if (event.key === "Escape") setOpen(false);
                }}
            >
                <Backdrop open={open} onClick={() => setOpen(false)} />
                {open && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={PICTURE.alt}
                        className="fixed inset-0 z-60 m-auto h-fit w-[calc(100%-2rem)] max-w-4xl"
                    >
                        <Image
                            {...PICTURE}
                            className="aspect-video w-full rounded-xl object-cover shadow-xl"
                        />
                        <Button
                            size="icon"
                            aria-label="Close the picture"
                            className="absolute end-3 top-3 rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                            onClick={() => setOpen(false)}
                        >
                            <XIcon aria-hidden="true" />
                        </Button>
                    </div>
                )}
            </FocusTrap>
        </>
    );
}
