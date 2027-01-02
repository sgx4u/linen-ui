"use client";

import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";
import {
    DataTable,
    DataTableFilters,
    DataTablePages,
    DataTableSearch,
    useDataTable,
} from "@/components/ui/data-table";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";
import { URLS } from "@/constants/url.constant";

const STATUS_VARIANTS = {
    Live: "success-light",
    Draft: "muted-light",
    "In review": "warn-light",
} as const;

type PageType = {
    readonly picture: number;
    readonly name: string;
    readonly address: string;
    readonly status: keyof typeof STATUS_VARIANTS;
    readonly owner: string;
    readonly elements: number;
};

const pages: readonly PageType[] = [
    {
        picture: 112,
        name: "Home",
        address: "/",
        status: "Live",
        owner: "Page Builder",
        elements: 24,
    },
    {
        picture: 43,
        name: "Installation",
        address: "/docs/installation",
        status: "Live",
        owner: "Docs Writer",
        elements: 9,
    },
    {
        picture: 87,
        name: "Styling",
        address: "/docs/styling",
        status: "In review",
        owner: "Theme Designer",
        elements: 16,
    },
    {
        picture: 90,
        name: "Components",
        address: "/docs/components",
        status: "Live",
        owner: "Docs Writer",
        elements: 18,
    },
    {
        picture: 58,
        name: "Roadmap",
        address: "/docs/roadmap",
        status: "Draft",
        owner: "Page Builder",
        elements: 7,
    },
    {
        picture: 116,
        name: "Configuration",
        address: "/docs/configuration",
        status: "Live",
        owner: "Docs Writer",
        elements: 11,
    },
    {
        picture: 114,
        name: "Releases",
        address: "/docs/releases",
        status: "In review",
        owner: "Code Reviewer",
        elements: 8,
    },
    {
        picture: 53,
        name: "Contributing",
        address: "/docs/contributing",
        status: "Draft",
        owner: "Code Reviewer",
        elements: 6,
    },
    {
        picture: 74,
        name: "Commands",
        address: "/docs/commands",
        status: "Live",
        owner: "Docs Writer",
        elements: 12,
    },
];

export function DataTableDefaultDemo(): JSX.Element {
    const table = useDataTable({
        rows: pages,
        idOf: (page) => page.address,
        columns: [
            {
                id: "name",
                header: "Page",
                value: (page) => page.name,
                draw: (page) => (
                    <div className="flex items-center gap-1.5">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${page.picture}.webp`}
                            alt=""
                            className="h-9 w-14 shrink-0 rounded-md object-cover"
                        />
                        <div className="grid">
                            <span className="font-medium">{page.name}</span>
                            <Text variant="small">{page.address}</Text>
                        </div>
                    </div>
                ),
            },
            {
                id: "status",
                header: "Status",
                value: (page) => page.status,
                filter: "choice",
                draw: (page) => (
                    <Badge variant={STATUS_VARIANTS[page.status]}>
                        {page.status}
                    </Badge>
                ),
            },
            {
                id: "owner",
                header: "Owner",
                value: (page) => page.owner,
                filter: "choice",
            },
            {
                id: "elements",
                header: "Elements",
                value: (page) => page.elements,
                filter: "number",
                alignEnd: true,
            },
        ],
        pageSize: 5,
    });

    return (
        <div className="flex w-full flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
                <DataTableSearch
                    table={table}
                    label="Search pages"
                    className="max-w-60"
                />
                <DataTableFilters table={table} />
            </div>
            <DataTable
                table={table}
                caption="Pages of your website"
                scrollHint
                empty="No page found"
                pickable
            />
            <DataTablePages table={table} />
        </div>
    );
}
