"use client";

import type { JSX } from "react";
import {
    Sortable,
    SortableGroup,
    SortableItem,
} from "@/components/ui/sortable";

const PAGES: Record<string, string> = {
    docs: "Get started",
    installation: "Installation",
    styling: "Styling",
    commands: "Commands",
    releases: "Releases",
};

const LISTS = [
    { list: "sidebar", title: "In the sidebar" },
    { list: "hidden", title: "Hidden" },
];

export function SortableGroupDemo(): JSX.Element {
    return (
        <SortableGroup
            defaultValues={{
                sidebar: ["docs", "installation", "styling", "commands"],
                hidden: ["releases"],
            }}
            className="grid w-full max-w-lg gap-4 mobile:grid-cols-2"
        >
            {LISTS.map(({ list, title }) => (
                <div
                    key={list}
                    data-sortable-zone=""
                    className="flex flex-col gap-1.5 rounded-xl bg-muted-accent p-3"
                >
                    <p className="px-1 text-sm font-semibold">{title}</p>
                    <Sortable
                        list={list}
                        label={title}
                        gap="sm"
                        className="min-h-24 flex-1"
                    >
                        {(values) =>
                            values.map((id) => (
                                <SortableItem
                                    key={id}
                                    value={id}
                                    className="border bg-card px-3 py-2 text-sm"
                                >
                                    {PAGES[id]}
                                </SortableItem>
                            ))
                        }
                    </Sortable>
                </div>
            ))}
        </SortableGroup>
    );
}
