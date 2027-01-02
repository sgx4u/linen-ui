"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { Loader } from "@/components/ui/loader";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";

const VARIANTS = ["spin", "spokes", "dots"] as const;

export function LoaderDefaultDemo(): JSX.Element {
    const [variant, setVariant] = useState<(typeof VARIANTS)[number]>("spin");
    const [isLoading, setIsLoading] = useState(true);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <div className="relative overflow-hidden rounded-xl">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/97.webp`}
                    alt="A small cafe with bar stools"
                    className={cn(
                        "aspect-video w-full object-cover transition duration-slow motion-reduce:transition-none",
                        isLoading && "scale-110 blur-lg",
                    )}
                />
                {isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-overlay text-light">
                        <Loader
                            variant={variant}
                            label="Loading the picture"
                            className="size-14"
                        />
                        <span
                            className="text-sm font-medium"
                            aria-hidden="true"
                        >
                            Loading the picture
                        </span>
                    </div>
                )}
            </div>
            <div className="flex items-center justify-between gap-2 max-[23rem]:flex-col">
                <ToggleGroup
                    label="Kind of loader"
                    size="sm"
                    value={[variant]}
                    onValueChange={([next]) => {
                        const chosen = VARIANTS.find((one) => one === next);
                        if (chosen) setVariant(chosen);
                    }}
                >
                    {VARIANTS.map((one) => (
                        <ToggleGroupItem
                            key={one}
                            value={one}
                            className="px-3 capitalize"
                        >
                            {one}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <Switch
                    label="Loading"
                    checked={isLoading}
                    onCheckedChange={setIsLoading}
                />
            </div>
        </div>
    );
}
