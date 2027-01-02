"use client";

import type { JSX } from "react";

import { Sortable, SortableItem } from "@/components/ui/sortable";

const STEPS: Record<string, string> = {
    add: "Add the elements you need",
    theme: "Set the colors of your theme",
    page: "Put a page together",
    ship: "Publish your docs site",
};

export function SortableWholeItemDemo(): JSX.Element {
    return (
        <Sortable
            label="Steps to publish"
            defaultValues={Object.keys(STEPS)}
            className="w-full max-w-sm"
        >
            {(order) =>
                order.map((id, index) => (
                    <SortableItem
                        key={id}
                        value={id}
                        className="flex items-center gap-2 border bg-card px-3 py-2 text-sm"
                    >
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted-light text-xs font-medium">
                            {index + 1}
                        </span>
                        {STEPS[id]}
                    </SortableItem>
                ))
            }
        </Sortable>
    );
}
