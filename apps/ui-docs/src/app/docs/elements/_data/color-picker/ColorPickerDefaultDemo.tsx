"use client";

import { type JSX, useState } from "react";
import { MousePointer2Icon } from "lucide-react";
import { getMostReadableColor } from "@sgx4u/color";
import { cn } from "linen-ui";

import {
    ColorPicker,
    ColorPickerContent,
    ColorPickerFields,
    ColorPickerTrigger,
} from "@/components/ui/color-picker";

const NAMES = ["Page", "Card", "Accent", "Primary", "Text"];

export function ColorPickerDefaultDemo(): JSX.Element {
    const [palette, setPalette] = useState([
        "#fef3c7",
        "#fdba74",
        "#f43f5e",
        "#7c3aed",
        "#1e1b4b",
    ]);
    const [hasClicked, setHasClicked] = useState(false);

    return (
        <div className="group flex w-full flex-col overflow-hidden rounded-xl mobile:h-80 mobile:flex-row">
            {NAMES.map((name, index) => {
                const color = palette[index] ?? "#000000";
                // A mouse pointer clicks the middle color until the first click.
                const isHinted = name === "Accent" && !hasClicked;

                return (
                    <ColorPicker
                        key={name}
                        aria-label={name}
                        value={color}
                        onValueChange={(next) => {
                            setPalette(palette.with(index, next));
                        }}
                    >
                        <ColorPickerTrigger
                            icon={isHinted && <TapHint />}
                            style={{
                                backgroundColor: color,
                                color: getMostReadableColor({
                                    background: color,
                                    candidates: ["#ffffff", "#18181b"],
                                }),
                            }}
                            className={cn(
                                "relative h-16 w-full min-w-0 cursor-pointer items-center rounded-none border-0 px-4 transition-[flex-grow] duration-300 focus-visible:ring-0 focus-visible:inset-ring-3 focus-visible:inset-ring-current motion-reduce:transition-none mobile:h-full mobile:w-0 mobile:flex-1 mobile:items-end mobile:py-4 mobile:hover:flex-2 mobile:focus-visible:flex-2 mobile:aria-expanded:flex-2",
                                isHinted && "mobile:not-group-hover:flex-2",
                            )}
                            onClick={() => {
                                setHasClicked(true);
                            }}
                        >
                            <span className="flex items-center justify-between gap-2 text-start mobile:flex-col mobile:items-start mobile:gap-0">
                                <span className="text-sm font-medium">
                                    {name}
                                </span>
                                <span className="font-mono text-xs">
                                    {color}
                                </span>
                            </span>
                        </ColorPickerTrigger>
                        <ColorPickerContent align="center" aria-label={name}>
                            <ColorPickerFields />
                        </ColorPickerContent>
                    </ColorPicker>
                );
            })}
        </div>
    );
}

function TapHint(): JSX.Element {
    return (
        <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity group-hover:opacity-0"
        >
            <span className="relative">
                <span className="absolute -top-2.5 -left-2.5 size-8 animate-ping rounded-full bg-light motion-reduce:animate-none" />
                <MousePointer2Icon
                    strokeWidth={1.5}
                    className="relative size-9 fill-light text-dark"
                />
            </span>
        </span>
    );
}
