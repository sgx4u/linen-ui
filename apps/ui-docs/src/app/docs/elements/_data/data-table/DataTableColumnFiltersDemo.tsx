"use client";

import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";
import {
    DataTable,
    DataTableFilters,
    useDataTable,
} from "@/components/ui/data-table";

const PRIORITY_VARIANTS = {
    High: "danger-light",
    Medium: "warn-light",
    Low: "muted-light",
} as const;

type TaskType = {
    readonly name: string;
    readonly area: string;
    readonly priority: keyof typeof PRIORITY_VARIANTS;
    readonly hours: number;
};

const tasks: readonly TaskType[] = [
    {
        name: "Pick the brand colors",
        area: "Theme",
        priority: "High",
        hours: 3,
    },
    {
        name: "Write the install guide",
        area: "Docs",
        priority: "High",
        hours: 5,
    },
    {
        name: "Add the sign-up form",
        area: "Pages",
        priority: "Medium",
        hours: 6,
    },
    {
        name: "Check the dark theme",
        area: "Theme",
        priority: "Medium",
        hours: 2,
    },
    { name: "Build the home page", area: "Pages", priority: "High", hours: 8 },
    {
        name: "Fix links in the guides",
        area: "Docs",
        priority: "Low",
        hours: 1,
    },
    {
        name: "Try the menu on a phone",
        area: "Pages",
        priority: "Low",
        hours: 2,
    },
];

export function DataTableColumnFiltersDemo(): JSX.Element {
    const table = useDataTable({
        rows: tasks,
        idOf: (task) => task.name,
        columns: [
            { id: "name", header: "Task", value: (task) => task.name },
            {
                id: "area",
                header: "Area",
                value: (task) => task.area,
                filter: "choice",
            },
            {
                id: "priority",
                header: "Priority",
                value: (task) => task.priority,
                filter: "choice",
                draw: (task) => (
                    <Badge variant={PRIORITY_VARIANTS[task.priority]}>
                        {task.priority}
                    </Badge>
                ),
            },
            {
                id: "hours",
                header: "Hours",
                value: (task) => task.hours,
                filter: "number",
                alignEnd: true,
            },
        ],
    });

    return (
        <div className="flex w-full flex-col gap-3">
            <DataTableFilters table={table} className="self-end" />
            <DataTable
                table={table}
                caption="Tasks of your project"
                scrollHint
                empty="No task fits these filters"
            />
        </div>
    );
}
