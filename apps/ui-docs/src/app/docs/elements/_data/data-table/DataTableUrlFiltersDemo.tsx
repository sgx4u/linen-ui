"use client";

import { type JSX, useEffect, useRef } from "react";

import { Badge } from "@/components/ui/badge";
import {
    DataTable,
    DataTableSearch,
    useDataTable,
} from "@/components/ui/data-table";
import { Text } from "@/components/ui/text";

const guides = [
    { name: "Add your first element", topic: "Basics", minutes: 4 },
    { name: "Build a page with an agent", topic: "Agents", minutes: 9 },
    { name: "Change the brand colors", topic: "Theme", minutes: 5 },
    { name: "Make a dark theme", topic: "Theme", minutes: 7 },
    { name: "Move from an older version", topic: "Basics", minutes: 6 },
    { name: "Show a form in a dialog", topic: "Forms", minutes: 8 },
];

export function DataTableUrlFiltersDemo(): JSX.Element {
    const table = useDataTable({
        rows: guides,
        idOf: (guide) => guide.name,
        columns: [
            {
                id: "name",
                header: "Guide",
                value: (guide) => guide.name,
            },
            {
                id: "topic",
                header: "Topic",
                value: (guide) => guide.topic,
                draw: (guide) => (
                    <Badge variant="secondary-light">{guide.topic}</Badge>
                ),
            },
            {
                id: "minutes",
                header: "Reading time",
                value: (guide) => guide.minutes,
                text: (guide) => `${guide.minutes} min`,
                alignEnd: true,
            },
        ],
    });
    const setSearch = useRef(table.setSearch);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setSearch.current(params.get("tableSearch") ?? "");
    }, []);

    return (
        <div className="flex w-full flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
                <DataTableSearch
                    table={table}
                    label="Search guides"
                    className="max-w-60"
                    onChange={(event) => {
                        const url = new URL(window.location.href);
                        const value = event.currentTarget.value;
                        if (value === "")
                            url.searchParams.delete("tableSearch");
                        else url.searchParams.set("tableSearch", value);
                        window.history.replaceState(null, "", url);
                    }}
                />
                {table.search !== "" && (
                    <Text variant="small" className="font-mono">
                        ?tableSearch={encodeURIComponent(table.search)}
                    </Text>
                )}
            </div>
            <DataTable
                table={table}
                caption="Guides"
                empty="No guide found"
                scrollHint
            />
        </div>
    );
}
