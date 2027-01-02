"use client";

import type { JSX } from "react";

import { DataTable, useDataTable } from "@/components/ui/data-table";

const FAMILIES = [
    "Red",
    "Orange",
    "Yellow",
    "Lime",
    "Green",
    "Teal",
    "Cyan",
    "Sky",
    "Blue",
    "Indigo",
    "Purple",
    "Pink",
];

/** A thousand shades, from red around the color wheel to pink. */
const shades = Array.from({ length: 1000 }, (_, at) => ({
    number: at + 1,
    family: FAMILIES[Math.floor((at / 1000) * FAMILIES.length)] ?? "Red",
    color: `oklch(${65 + (at % 5) * 5}% 0.15 ${((25 + at * 0.33) % 360).toFixed(1)})`,
}));

export function DataTableRowVirtualizationDemo(): JSX.Element {
    const table = useDataTable({
        rows: shades,
        idOf: (shade) => String(shade.number),
        columns: [
            {
                id: "number",
                header: "Shade",
                width: 96,
                text: (shade) => String(shade.number),
            },
            {
                id: "color",
                header: "Color",
                width: 300,
                draw: (shade) => (
                    <span className="flex items-center gap-2 font-mono text-xs">
                        <span
                            aria-hidden="true"
                            className="h-6 w-12 shrink-0 rounded-md"
                            style={{ backgroundColor: shade.color }}
                        />
                        {shade.color}
                    </span>
                ),
            },
            { id: "family", header: "Family", text: (shade) => shade.family },
        ],
    });

    return (
        <DataTable
            table={table}
            caption="A thousand shades"
            height={288}
            rowHeight={41}
        />
    );
}
