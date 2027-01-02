"use client";

import type { JSX } from "react";
import { PictureInPicture2 } from "lucide-react";

import {
    FloatingWindow,
    FloatingWindowBody,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowTrigger,
} from "@/components/ui/floating-window";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

export function FloatingWindowPictureDemo(): JSX.Element {
    return (
        <FloatingWindow
            defaultPosition={{ x: 24, y: 96 }}
            defaultSize={{ width: 320, height: 224 }}
            minWidth={200}
        >
            <FloatingWindowTrigger variant="outline">
                <PictureInPicture2 aria-hidden="true" />
                Keep the picture in view
            </FloatingWindowTrigger>
            <FloatingWindowContent aria-label="Red canna lily">
                <FloatingWindowHeader className="justify-end">
                    <FloatingWindowClose />
                </FloatingWindowHeader>
                <FloatingWindowBody className="overflow-hidden px-1.5 pb-1.5">
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/25.webp`}
                        alt="Red canna lily"
                        className="size-full rounded-md object-cover"
                    />
                </FloatingWindowBody>
            </FloatingWindowContent>
        </FloatingWindow>
    );
}
