"use client";

import {
    ContrastIcon,
    FlipVertical2Icon,
    Grid3x3Icon,
    ZoomInIcon,
} from "lucide-react";
import { type JSX, useState } from "react";

import { Toggle } from "@/components/ui/toggle";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const EFFECTS = [
    { name: "Grid", icon: Grid3x3Icon },
    { name: "Gray", icon: ContrastIcon },
    { name: "Mirror", icon: FlipVertical2Icon },
    { name: "Zoom", icon: ZoomInIcon },
] as const;

type EffectType = (typeof EFFECTS)[number]["name"];

export function ToggleDefaultDemo(): JSX.Element {
    const [effects, setEffects] = useState<readonly EffectType[]>(["Grid"]);

    return (
        <div className="mx-auto grid w-full max-w-md gap-3">
            <div className="relative aspect-video overflow-hidden rounded-xl">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/31.webp`}
                    alt="Roses by a fence"
                    className={cn(
                        "size-full object-cover transition-[filter,scale] duration-300 motion-reduce:transition-none",
                        effects.includes("Gray") && "grayscale",
                        effects.includes("Zoom") && "scale-150",
                        effects.includes("Mirror") && "-scale-x-100",
                        effects.includes("Zoom") &&
                            effects.includes("Mirror") &&
                            "-scale-x-150",
                    )}
                />
                {effects.includes("Grid") && (
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 grid grid-cols-3 grid-rows-3 divide-x divide-y divide-light"
                    >
                        {Array.from({ length: 9 }, (_, index) => (
                            <span key={index} />
                        ))}
                    </div>
                )}
            </div>
            <div
                role="group"
                aria-label="Picture effects"
                className="grid grid-cols-2 gap-2 mobile:grid-cols-4"
            >
                {EFFECTS.map(({ name, icon: EffectIcon }) => (
                    <Toggle
                        key={name}
                        variant="outline"
                        size="md"
                        pressed={effects.includes(name)}
                        onPressedChange={(pressed) => {
                            setEffects(
                                pressed
                                    ? [...effects, name]
                                    : effects.filter((other) => other !== name),
                            );
                        }}
                    >
                        <EffectIcon aria-hidden="true" className="size-4" />
                        {name}
                    </Toggle>
                ))}
            </div>
        </div>
    );
}
