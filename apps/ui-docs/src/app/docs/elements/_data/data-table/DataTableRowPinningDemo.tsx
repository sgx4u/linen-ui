"use client";

import { type JSX, useState } from "react";
import { PinIcon, PinOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable, useDataTable } from "@/components/ui/data-table";

const notes = [
    {
        title: "Add dark pictures to the Card",
        from: "Theme Designer",
        day: "Today",
    },
    { title: "The install guide is ready", from: "Docs Writer", day: "Today" },
    {
        title: "How we name our colors",
        from: "Theme Designer",
        day: "Yesterday",
    },
    { title: "Home page, second version", from: "Page Builder", day: "Monday" },
    { title: "Rules for a pull request", from: "Code Reviewer", day: "Monday" },
];

export function DataTableRowPinningDemo(): JSX.Element {
    const [pinned, setPinned] = useState(["Rules for a pull request"]);
    const table = useDataTable({
        // The pinned rows go first. No column has a `value`, so none is sorted.
        rows: [
            ...notes.filter((note) => pinned.includes(note.title)),
            ...notes.filter((note) => !pinned.includes(note.title)),
        ],
        idOf: (note) => note.title,
        columns: [
            {
                id: "title",
                header: "Note",
                draw: (note) => (
                    <span className="flex items-center gap-1.5 font-medium">
                        {note.title}
                        {pinned.includes(note.title) && (
                            <PinIcon
                                aria-hidden="true"
                                className="size-3.5 fill-current text-secondary-dark"
                            />
                        )}
                    </span>
                ),
            },
            { id: "from", header: "From", text: (note) => note.from },
            { id: "day", header: "Added", text: (note) => note.day },
            {
                id: "pin",
                header: "Pin",
                width: 64,
                draw: ({ title }) => {
                    const isPinned = pinned.includes(title);
                    const Mark = isPinned ? PinOffIcon : PinIcon;

                    return (
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`${isPinned ? "Unpin" : "Pin"} ${title}`}
                            onClick={() => {
                                setPinned(
                                    isPinned
                                        ? pinned.filter((one) => one !== title)
                                        : [...pinned, title],
                                );
                            }}
                        >
                            <Mark aria-hidden="true" className="size-4" />
                        </Button>
                    );
                },
            },
        ],
    });

    return <DataTable table={table} caption="Notes of the team" scrollHint />;
}
