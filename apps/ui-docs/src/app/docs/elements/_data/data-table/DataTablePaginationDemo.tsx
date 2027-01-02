"use client";

import type { JSX } from "react";
import { CircleCheckIcon, CircleDashedIcon } from "lucide-react";

import {
    DataTable,
    DataTablePages,
    useDataTable,
} from "@/components/ui/data-table";

const steps = [
    { name: "Create the project", area: "Setup", done: true },
    { name: "Install linen-ui", area: "Setup", done: true },
    { name: "Copy the theme into globals.css", area: "Setup", done: true },
    { name: "Choose the brand colors", area: "Theme", done: true },
    { name: "Set the corner radius", area: "Theme", done: true },
    { name: "Check the dark theme", area: "Theme", done: true },
    { name: "Add the Button and the Card", area: "Elements", done: true },
    { name: "Add the Sidebar", area: "Elements", done: false },
    { name: "Add the Data Table", area: "Elements", done: false },
    { name: "Build the home page", area: "Pages", done: false },
    { name: "Build the settings page", area: "Pages", done: false },
    { name: "Write the first guide", area: "Docs", done: false },
    { name: "Try every page on a phone", area: "Launch", done: false },
    { name: "Publish the website", area: "Launch", done: false },
].map((step, at) => ({ ...step, number: at + 1 }));

export function DataTablePaginationDemo(): JSX.Element {
    const table = useDataTable({
        rows: steps,
        idOf: (step) => step.name,
        columns: [
            {
                id: "number",
                header: "Step",
                width: 64,
                text: (step) => String(step.number),
            },
            {
                id: "name",
                header: "What to do",
                width: 280,
                text: (step) => step.name,
            },
            { id: "area", header: "Area", text: (step) => step.area },
            {
                id: "done",
                header: "Status",
                draw: ({ done }) => (
                    <span className="flex items-center gap-1.5">
                        {done ? (
                            <CircleCheckIcon
                                aria-hidden="true"
                                className="size-4 text-success-dark"
                            />
                        ) : (
                            <CircleDashedIcon
                                aria-hidden="true"
                                className="size-4 text-muted-foreground"
                            />
                        )}
                        {done ? "Done" : "To do"}
                    </span>
                ),
            },
        ],
        pageSize: 5,
    });

    return (
        <div className="flex w-full flex-col gap-3">
            <DataTable
                table={table}
                caption="Steps to your first website"
                scrollHint
            />
            <DataTablePages table={table} />
        </div>
    );
}
