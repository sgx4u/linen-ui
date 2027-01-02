"use client";

import type { JSX } from "react";
import { CheckIcon, MinusIcon } from "lucide-react";

import { DataTable, useDataTable } from "@/components/ui/data-table";

const checks = [
    "Mobile",
    "Tablet",
    "Desktop",
    "Dark theme",
    "Right to left",
    "Keyboard",
    "Screen reader",
];

const pages = [
    { name: "Home", done: ["Mobile", "Tablet", "Desktop", "Dark theme"] },
    { name: "Installation", done: checks },
    { name: "Styling", done: ["Desktop", "Dark theme", "Keyboard"] },
    { name: "Components", done: ["Mobile", "Desktop", "Screen reader"] },
    { name: "Roadmap", done: ["Desktop"] },
];

export function DataTableColumnPinningDemo(): JSX.Element {
    const table = useDataTable({
        rows: pages,
        idOf: (page) => page.name,
        columns: [
            {
                id: "name",
                header: "Page",
                width: 140,
                pin: "start",
                draw: (page) => (
                    <span className="font-medium">{page.name}</span>
                ),
            },
            ...checks.map((check) => ({
                id: check,
                header: check,
                width: 160,
                draw: (page: (typeof pages)[number]) =>
                    page.done.includes(check) ? (
                        <CheckIcon
                            role="img"
                            aria-label="Checked"
                            className="size-4 text-success-dark"
                        />
                    ) : (
                        <MinusIcon
                            role="img"
                            aria-label="Not checked yet"
                            className="size-4 text-muted-foreground"
                        />
                    ),
            })),
            {
                id: "total",
                header: "Done",
                width: 100,
                pin: "end",
                text: (page) => `${page.done.length} of ${checks.length}`,
            },
        ],
    });

    return (
        <DataTable
            table={table}
            caption="What is checked on each page"
            pinnable
        />
    );
}
