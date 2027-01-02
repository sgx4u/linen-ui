"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { StickyBox } from "@/components/ui/sticky-box";

const pictures = [
    { id: 8, group: "Flowers", alt: "A white and a red rose in the dark" },
    { id: 52, group: "Views", alt: "A green forest in the mist" },
    { id: 13, group: "Leaves", alt: "A green plant with drops of water" },
    { id: 30, group: "Flowers", alt: "Pink cherry blossom on a branch" },
    { id: 46, group: "Views", alt: "Red maple trees in a forest" },
    { id: 144, group: "Leaves", alt: "Fruit on a tree" },
    { id: 139, group: "Flowers", alt: "White flowers in front of the sun" },
    { id: 57, group: "Views", alt: "A path under red trees in autumn" },
    { id: 14, group: "Leaves", alt: "Ivy that hangs down a dark wall" },
    { id: 35, group: "Flowers", alt: "A bee on a white flower" },
    { id: 58, group: "Views", alt: "A path through an autumn forest" },
    { id: 49, group: "Leaves", alt: "Green maple leaves against the light" },
];

const groups = ["All", "Flowers", "Leaves", "Views"];

export function StickyBoxOffsetDemo(): JSX.Element {
    const [group, setGroup] = useState("All");
    const shown = pictures.filter(
        (picture) => group === "All" || picture.group === group,
    );

    return (
        <div className="h-96 w-full max-w-2xl overflow-y-auto rounded-xl border">
            <StickyBox className="top-2 my-2 flex justify-center">
                <div
                    role="group"
                    aria-label="Pictures to show"
                    className="flex gap-1 rounded-full bg-light p-1 text-dark shadow-md"
                >
                    {groups.map((name) => (
                        <Button
                            key={name}
                            size="sm"
                            variant="ghost"
                            aria-pressed={name === group}
                            className={cn(
                                "rounded-full px-2 text-dark hover:bg-dark hover:text-light mobile:px-4",
                                name === group && "bg-dark text-light",
                            )}
                            onClick={() => setGroup(name)}
                        >
                            {name}
                        </Button>
                    ))}
                </div>
            </StickyBox>

            <ul className="grid grid-cols-2 gap-4 p-4 pt-0 tablet:grid-cols-3">
                {shown.map(({ id, alt }) => (
                    <li key={id}>
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                            alt={alt}
                            className="aspect-square w-full rounded-md object-cover"
                        />
                    </li>
                ))}
            </ul>
        </div>
    );
}
