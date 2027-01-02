"use client";

import type { JSX } from "react";
import { ShuffleIcon, SlidersHorizontalIcon } from "lucide-react";

import { themeName, themePresets, type ThemeType } from "@linen-ui/cli/theme";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { swatchOf, titleOf } from "./ThemeControls";

type ThemeBarPropsType = {
    theme: ThemeType;
    onThemeChange: (theme: ThemeType) => void;
    onShuffle: () => void;
};

/**
 * Renders the presets in a small bar at the bottom of the samples, so a reader
 * can change the theme without going back to the top.
 */
export function ThemeBar({
    theme,
    onThemeChange,
    onShuffle,
}: ThemeBarPropsType): JSX.Element {
    const chosen = themeName(theme);

    return (
        <div
            role="group"
            aria-label="Theme of the samples"
            className="sticky bottom-4 z-10 mx-auto mbs-6 flex w-fit max-w-full items-center gap-0.5 rounded-full border bg-background p-1 shadow-lg mobile:gap-1 mobile:p-1.5"
        >
            {Object.entries(themePresets).map(([name, one]) => (
                <button
                    key={name}
                    type="button"
                    title={titleOf(name)}
                    aria-label={titleOf(name)}
                    aria-pressed={name === chosen}
                    onClick={() => onThemeChange(one)}
                    className={cn(
                        "size-6 shrink-0 cursor-pointer rounded-full p-1 focus-visible:outline-2 focus-visible:outline-primary mobile:size-7",
                        name === chosen && "ring-2 ring-primary",
                    )}
                >
                    <span
                        aria-hidden="true"
                        className="block size-full rounded-full forced-color-adjust-none"
                        style={{
                            background: `linear-gradient(135deg, ${swatchOf(one.primary)} 50%, ${swatchOf(one.secondary)} 50%)`,
                        }}
                    />
                </button>
            ))}
            <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Shuffle"
                className="rounded-full"
                onClick={onShuffle}
            >
                <ShuffleIcon aria-hidden="true" />
            </Button>
            <Button
                asChild
                variant="ghost"
                size="icon-sm"
                className="rounded-full"
            >
                <a href="#theme-builder" aria-label="All choices">
                    <SlidersHorizontalIcon aria-hidden="true" />
                </a>
            </Button>
        </div>
    );
}
