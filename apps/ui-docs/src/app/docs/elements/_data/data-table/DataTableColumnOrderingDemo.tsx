"use client";

import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";
import { DataTable, useDataTable } from "@/components/ui/data-table";

const builds = [
    {
        id: "Build 128",
        branch: "main",
        result: "Passed",
        pages: 42,
        seconds: 38,
    },
    {
        id: "Build 127",
        branch: "dark-theme",
        result: "Failed",
        pages: 41,
        seconds: 12,
    },
    {
        id: "Build 126",
        branch: "dark-theme",
        result: "Passed",
        pages: 41,
        seconds: 36,
    },
    {
        id: "Build 125",
        branch: "new-home",
        result: "Passed",
        pages: 40,
        seconds: 35,
    },
    {
        id: "Build 124",
        branch: "main",
        result: "Passed",
        pages: 39,
        seconds: 34,
    },
];

export function DataTableColumnOrderingDemo(): JSX.Element {
    const table = useDataTable({
        rows: builds,
        idOf: (build) => build.id,
        columns: [
            { id: "id", header: "Build", text: (build) => build.id },
            {
                id: "result",
                header: "Result",
                draw: (build) => (
                    <Badge
                        variant={
                            build.result === "Passed"
                                ? "success-light"
                                : "danger-light"
                        }
                    >
                        {build.result}
                    </Badge>
                ),
            },
            {
                id: "branch",
                header: "Branch",
                draw: (build) => (
                    <span className="font-mono text-xs">{build.branch}</span>
                ),
            },
            {
                id: "pages",
                header: "Pages",
                text: (build) => String(build.pages),
            },
            {
                id: "time",
                header: "Time",
                text: (build) => `${build.seconds} s`,
            },
        ],
    });

    return (
        <DataTable
            table={table}
            caption="Builds of your website"
            reorderable
            scrollHint
        />
    );
}
