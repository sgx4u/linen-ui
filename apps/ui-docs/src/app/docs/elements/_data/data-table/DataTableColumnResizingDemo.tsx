"use client";

import { type JSX, useState } from "react";
import { FileCode2Icon } from "lucide-react";

import { DataTable, useDataTable } from "@/components/ui/data-table";
import { Slider } from "@/components/ui/slider";

const files = [
    { path: "src/app/globals.css", change: "New brand colors" },
    { path: "src/app/page.tsx", change: "Bigger picture at the top" },
    { path: "src/app/docs/installation/page.tsx", change: "Clearer steps" },
    { path: "src/components/ui/button/button.tsx", change: "Rounder corners" },
    { path: "src/components/ui/card/card.tsx", change: "Softer shadow" },
];

export function DataTableColumnResizingDemo(): JSX.Element {
    const [width, setWidth] = useState(220);
    const table = useDataTable({
        rows: files,
        idOf: (file) => file.path,
        columns: [
            {
                id: "path",
                header: "File",
                width,
                draw: (file) => (
                    <span
                        className="flex items-center gap-1.5"
                        style={{ width: width - 32 }}
                    >
                        <FileCode2Icon
                            aria-hidden="true"
                            className="size-4 shrink-0 text-muted-foreground"
                        />
                        <span className="truncate" title={file.path}>
                            {file.path}
                        </span>
                    </span>
                ),
            },
            {
                id: "change",
                header: "Change",
                text: (file) => file.change,
                width: 220,
            },
        ],
    });

    return (
        <div className="flex w-full flex-col gap-3">
            <Slider
                label="Width of the File column"
                className="max-w-60"
                min={140}
                max={400}
                value={width}
                onValueChange={(value) => {
                    if (typeof value === "number") setWidth(value);
                }}
            />
            <DataTable table={table} caption="Changed files" scrollHint />
        </div>
    );
}
