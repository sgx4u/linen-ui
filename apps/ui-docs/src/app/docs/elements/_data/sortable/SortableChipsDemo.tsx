"use client";

import type { JSX } from "react";

import { Sortable, SortableItem } from "@/components/ui/sortable";

const TOPICS = [
    "Forms",
    "Menus",
    "Layout",
    "Overlays",
    "Charts",
    "Agent",
    "Text",
    "Feedback",
];

export function SortableChipsDemo(): JSX.Element {
    return (
        <Sortable
            label="Order of the component groups"
            orientation="horizontal"
            defaultValues={TOPICS}
            className="w-full max-w-sm justify-center"
        >
            {(order) =>
                order.map((topic) => (
                    <SortableItem
                        key={topic}
                        value={topic}
                        className="rounded-full border bg-card px-3 py-1.5 text-sm"
                    >
                        {topic}
                    </SortableItem>
                ))
            }
        </Sortable>
    );
}
