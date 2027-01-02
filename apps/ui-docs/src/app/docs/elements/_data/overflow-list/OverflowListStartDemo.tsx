"use client";

import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";
import { OverflowList } from "@/components/ui/overflow-list";

const STEPS = [
    "Draft",
    "Theme",
    "Components",
    "Page layout",
    "Accessibility check",
    "Review",
    "Release",
];

export function OverflowListStartDemo(): JSX.Element {
    return (
        <div className="w-full max-w-xs">
            <p className="mbe-1.5 text-sm font-medium">Latest steps</p>
            <OverflowList
                collapseFrom="start"
                items={STEPS}
                moreProps={{ size: "xs", className: "rounded-full" }}
                renderItem={(step) => <Badge variant="outline">{step}</Badge>}
            />
        </div>
    );
}
