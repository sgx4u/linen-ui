"use client";

import { EyeOffIcon, RotateCcwIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Timer } from "@/components/ui/timer";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

/** Gives the moment ten seconds from now. */
function inTenSeconds(): string {
    return new Date(Date.now() + 10_000).toISOString();
}

export function TimerEndDemo(): JSX.Element {
    const [endsAt, setEndsAt] = useState(inTenSeconds);
    const [ended, setEnded] = useState(false);

    return (
        <div className="mx-auto grid w-full max-w-sm gap-3">
            <div className="relative overflow-hidden rounded-xl">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/2.webp`}
                    alt="Yellow and green waves"
                    className={cn(
                        "aspect-video w-full object-cover transition-[filter,scale] duration-500 motion-reduce:transition-none",
                        ended && "scale-110 blur-lg brightness-50",
                    )}
                />
                {ended && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-light">
                        <EyeOffIcon aria-hidden="true" className="size-6" />
                        <p className="text-sm font-medium">
                            This preview is closed
                        </p>
                        <Button
                            size="sm"
                            className="bg-light! text-dark! hover:opacity-90"
                            onClick={() => {
                                setEnded(false);
                                setEndsAt(inTenSeconds());
                            }}
                        >
                            <RotateCcwIcon aria-hidden="true" />
                            Open it again
                        </Button>
                    </div>
                )}
            </div>
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                    {ended ? "Preview closed" : "Preview closes in"}
                </span>
                <Timer
                    endsAt={endsAt}
                    label="Preview closes in"
                    endLabel="This preview is closed."
                    onEnd={() => {
                        setEnded(true);
                    }}
                    className={cn(
                        "font-semibold tabular-nums",
                        ended && "text-danger-dark",
                    )}
                />
            </div>
        </div>
    );
}
