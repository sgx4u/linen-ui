"use client";

import { useState, type JSX } from "react";

import {
    FloatingWindow,
    FloatingWindowBody,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowTitle,
    FloatingWindowTrigger,
} from "@/components/ui/floating-window";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

export function FloatingWindowSectionDemo(): JSX.Element {
    const [canvas, setCanvas] = useState<HTMLDivElement | null>(null);

    return (
        <FloatingWindow
            section={canvas}
            defaultOpen
            defaultPosition={{ x: 16, y: 16 }}
            defaultSize={{ width: 220, height: 130 }}
            minWidth={180}
            minHeight={110}
        >
            <div className="grid w-full max-w-2xl gap-3 tablet:grid-cols-[1fr_2fr]">
                <nav
                    aria-label="Layers"
                    className="rounded-xl border p-3 text-sm"
                >
                    <p className="font-semibold">Layers</p>
                    <ul className="mbs-3 grid gap-2 text-muted-foreground">
                        <li>Header</li>
                        <li>Picture</li>
                        <li>Footer</li>
                    </ul>
                    <FloatingWindowTrigger
                        size="sm"
                        variant="outline"
                        className="mbs-3"
                    >
                        Picture window
                    </FloatingWindowTrigger>
                </nav>
                <div
                    ref={setCanvas}
                    className="isolate h-72 overflow-hidden rounded-xl"
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/68.webp`}
                        alt="A long city street at sunset"
                        className="size-full object-cover"
                    />
                    <FloatingWindowContent>
                        <FloatingWindowHeader>
                            <FloatingWindowTitle>Picture</FloatingWindowTitle>
                        </FloatingWindowHeader>
                        <FloatingWindowBody>
                            Drag me: I stay over the canvas.
                        </FloatingWindowBody>
                    </FloatingWindowContent>
                </div>
            </div>
        </FloatingWindow>
    );
}
