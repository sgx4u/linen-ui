"use client";

import { useState, type JSX } from "react";
import { Minus, Plus, Scan } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Toolbar, ToolbarSeparator } from "@/components/ui/toolbar";
import { URLS } from "@/constants/url.constant";

export function ToolbarFloatingDemo(): JSX.Element {
    const [zoom, setZoom] = useState(100);

    return (
        <div className="relative h-72 w-full max-w-lg overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/1.webp`}
                alt="Purple swirls"
                className="size-full object-cover transition-[scale] duration-slow motion-reduce:transition-none"
                style={{ scale: String(zoom / 100) }}
            />
            <Toolbar
                label="Zoom"
                variant="floating"
                size="sm"
                className="absolute inset-s-1/2 bottom-3 -translate-x-1/2 rtl:translate-x-1/2"
            >
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Zoom out"
                    disabled={zoom <= 100}
                    focusableWhenDisabled
                    onClick={() => setZoom(zoom - 25)}
                >
                    <Minus aria-hidden="true" />
                </Button>
                <span className="w-12 text-center text-xs font-medium tabular-nums">
                    {zoom}%
                </span>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Zoom in"
                    disabled={zoom >= 200}
                    focusableWhenDisabled
                    onClick={() => setZoom(zoom + 25)}
                >
                    <Plus aria-hidden="true" />
                </Button>
                <ToolbarSeparator />
                <Button variant="ghost" size="sm" onClick={() => setZoom(100)}>
                    <Scan aria-hidden="true" />
                    Fit
                </Button>
            </Toolbar>
        </div>
    );
}
