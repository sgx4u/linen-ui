"use client";

import type { JSX } from "react";
import { usePathname } from "next/navigation";

import { cn } from "linen-ui";

import {
    getPagePatterns,
    type PatternPlaceType,
} from "../_data/page-patterns.data";

import {
    Background,
    type BackgroundPropsType,
} from "@/components/ui/background";

/**
 * Renders the pattern the open page has at a place, behind what is in the box. The
 * box is `relative`, and `isolate` too when it has a background.
 */
export function PagePattern({
    place,
    fade,
    className,
}: {
    place: PatternPlaceType;
    fade?: BackgroundPropsType["fade"];
    className?: string;
}): JSX.Element {
    const { patterns } = getPagePatterns(usePathname());

    return (
        <Background
            variant="pattern"
            {...patterns[place]}
            fade={fade}
            colors={["bg-border"]}
            className={cn("absolute -z-10 min-h-0 opacity-56", className)}
        />
    );
}

/**
 * Renders a patch of a pattern by the title of a section. It stands before the
 * section, and takes no room.
 */
export function SectionPattern({
    place,
}: {
    /** Which one of the page it is. */
    place: PatternPlaceType;
}): JSX.Element {
    return (
        <div className="relative">
            <PagePattern
                place={place}
                fade="edges"
                className="inset-x-0 -top-32 h-84 laptop:-top-28"
            />
        </div>
    );
}
