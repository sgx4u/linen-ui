"use client";

import { type JSX, useState } from "react";
import { SparklesIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Portal } from "@/components/ui/portal";
import { Switch } from "@/components/ui/switch";

/** A label that hangs over the corner of its box. */
function NewLabel(): JSX.Element {
    return (
        <span className="absolute -end-2 -top-3 flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-lg mobile:-end-3">
            <SparklesIcon className="size-4" aria-hidden="true" />
            New theme
        </span>
    );
}

export function PortalClippedDemo(): JSX.Element {
    const [frame, setFrame] = useState<HTMLDivElement | null>(null);
    const [hasPortal, setHasPortal] = useState(true);

    return (
        <div className="flex w-full max-w-xs flex-col items-center gap-3">
            <div ref={setFrame} className="relative w-full">
                {/* The box hides whatever goes over its edge. */}
                <div className="relative aspect-video overflow-hidden rounded-xl">
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/84.webp`}
                        alt="Bright colors on a film of soap"
                        className="size-full object-cover"
                    />
                    {hasPortal && frame ? (
                        <Portal container={frame}>
                            <NewLabel />
                        </Portal>
                    ) : (
                        <NewLabel />
                    )}
                </div>
            </div>
            <Switch
                label="Use a Portal"
                checked={hasPortal}
                onCheckedChange={setHasPortal}
            />
        </div>
    );
}
