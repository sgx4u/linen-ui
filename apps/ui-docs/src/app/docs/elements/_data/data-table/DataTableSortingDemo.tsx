"use client";

import type { JSX } from "react";

import { DataTable, useDataTable } from "@/components/ui/data-table";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const pictures = [
    {
        picture: 145,
        name: "Pink and white petals",
        size: 22,
        added: "2026-12-04",
    },
    { picture: 133, name: "Pink clouds", size: 19, added: "2026-12-18" },
    { picture: 64, name: "Distant galaxy", size: 8, added: "2026-11-27" },
    { picture: 14, name: "Green ivy", size: 42, added: "2026-12-11" },
    { picture: 26, name: "Lilac petals", size: 30, added: "2026-12-22" },
    { picture: 101, name: "Fruit market", size: 58, added: "2026-11-15" },
];

export function DataTableSortingDemo(): JSX.Element {
    const table = useDataTable({
        rows: pictures,
        idOf: (picture) => picture.name,
        columns: [
            {
                id: "name",
                header: "Picture",
                value: (picture) => picture.name,
                draw: ({ picture, name }) => (
                    <span className="flex items-center gap-1.5 font-medium">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                            alt=""
                            className="size-8 shrink-0 rounded-md object-cover"
                        />
                        {name}
                    </span>
                ),
            },
            {
                id: "added",
                header: "Added",
                value: (picture) => new Date(`${picture.added}T00:00:00`),
            },
            {
                id: "size",
                header: "Size",
                value: (picture) => picture.size,
                text: (picture) => `${picture.size} KB`,
                alignEnd: true,
            },
        ],
        defaultSort: [{ column: "size", descending: true }],
    });

    return (
        <DataTable
            table={table}
            caption="Pictures of your website"
            scrollHint
        />
    );
}
