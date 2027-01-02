"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { TourModule, type TourStepType } from "@/components/ui/tour-module";
import { URLS } from "@/constants/url.constant";

const STEPS: readonly TourStepType[] = [
    {
        target: "#tour-sides-target",
        title: "Top",
        content: "The card is above the picture.",
        side: "top",
    },
    {
        target: "#tour-sides-target",
        title: "Right",
        content: "It has the picture on its left now.",
        side: "right",
    },
    {
        target: "#tour-sides-target",
        title: "Bottom",
        content: "This is the side it takes when you choose none.",
        side: "bottom",
    },
    {
        target: "#tour-sides-target",
        title: "Left",
        content: "It has the picture on its right now.",
        side: "left",
    },
];

export function TourSidesDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [steps, setSteps] = useState(STEPS);

    return (
        <div className="grid justify-items-center gap-3">
            <img
                id="tour-sides-target"
                src={`${URLS.IMAGE_URLS.NATURE}/97.webp`}
                alt="Small cafe"
                className="h-28 w-48 rounded-xl object-cover"
            />
            <Button
                variant="outline"
                onClick={() => {
                    // A small screen has no room beside the picture.
                    const isWide =
                        window.matchMedia("(width >= 80rem)").matches;
                    setSteps(
                        STEPS.filter(
                            ({ side }) =>
                                isWide || side === "top" || side === "bottom",
                        ),
                    );
                    setOpen(true);
                }}
            >
                Go around the picture
            </Button>

            <TourModule steps={steps} open={open} onOpenChange={setOpen} />
        </div>
    );
}
