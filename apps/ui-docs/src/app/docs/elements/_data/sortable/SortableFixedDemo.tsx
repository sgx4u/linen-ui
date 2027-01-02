"use client";

import type { JSX } from "react";
import { LockIcon } from "lucide-react";

import {
    Sortable,
    SortableHandle,
    SortableItem,
} from "@/components/ui/sortable";

const LINKS: Record<string, string> = {
    home: "Home",
    components: "Components",
    styling: "Styling",
    commands: "Commands",
    help: "Help",
};

const FIXED = new Set(["home", "help"]);

export function SortableFixedDemo(): JSX.Element {
    return (
        <Sortable
            label="Menu of the docs site"
            defaultValues={Object.keys(LINKS)}
            className="w-full max-w-xs"
        >
            {(order) =>
                order.map((id) => (
                    <SortableItem
                        key={id}
                        value={id}
                        disabled={FIXED.has(id)}
                        className="flex min-h-11 items-center justify-between border bg-card p-1.5 ps-3 text-sm data-sortable-fixed:bg-muted-accent data-sortable-fixed:text-muted-foreground"
                    >
                        {LINKS[id]}
                        {FIXED.has(id) ? (
                            <LockIcon
                                className="me-2 size-4"
                                role="img"
                                aria-label="Stays in place"
                            />
                        ) : (
                            <SortableHandle label={`Move ${LINKS[id]}`} />
                        )}
                    </SortableItem>
                ))
            }
        </Sortable>
    );
}
