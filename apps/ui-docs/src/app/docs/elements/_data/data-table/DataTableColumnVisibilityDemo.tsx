"use client";

import type { JSX } from "react";

import {
    DataTable,
    DataTableColumns,
    useDataTable,
} from "@/components/ui/data-table";

const pages = [
    {
        name: "Home",
        owner: "Page Builder",
        language: "English",
        pictures: 8,
        updated: "Today",
    },
    {
        name: "Installation",
        owner: "Docs Writer",
        language: "English",
        pictures: 2,
        updated: "Today",
    },
    {
        name: "Styling",
        owner: "Theme Designer",
        language: "English",
        pictures: 5,
        updated: "Yesterday",
    },
    {
        name: "Startseite",
        owner: "Page Builder",
        language: "German",
        pictures: 8,
        updated: "Monday",
    },
    {
        name: "Accueil",
        owner: "Page Builder",
        language: "French",
        pictures: 8,
        updated: "Monday",
    },
];

export function DataTableColumnVisibilityDemo(): JSX.Element {
    const table = useDataTable({
        rows: pages,
        idOf: (page) => page.name,
        columns: [
            {
                id: "name",
                header: "Page",
                text: (page) => page.name,
                draw: (page) => (
                    <span className="font-medium">{page.name}</span>
                ),
            },
            { id: "owner", header: "Owner", text: (page) => page.owner },
            {
                id: "language",
                header: "Language",
                text: (page) => page.language,
            },
            {
                id: "pictures",
                header: "Pictures",
                text: (page) => String(page.pictures),
            },
            { id: "updated", header: "Updated", text: (page) => page.updated },
        ],
        defaultHidden: ["owner", "pictures"],
    });

    return (
        <div className="flex w-full flex-col gap-3">
            <DataTableColumns table={table} className="self-end" />
            <DataTable
                table={table}
                caption="Pages of your website"
                scrollHint
            />
        </div>
    );
}
