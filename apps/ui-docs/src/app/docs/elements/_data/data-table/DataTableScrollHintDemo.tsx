"use client";

import type { JSX } from "react";

import { DataTable, useDataTable } from "@/components/ui/data-table";

const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const pages = [
    {
        name: "Home",
        visits: [
            820, 910, 1040, 980, 1120, 1260, 1190, 1310, 1420, 1380, 1510, 1640,
        ],
    },
    {
        name: "Installation",
        visits: [410, 460, 520, 495, 580, 640, 615, 690, 735, 720, 790, 860],
    },
    {
        name: "Components",
        visits: [365, 390, 455, 440, 505, 570, 555, 610, 680, 665, 720, 775],
    },
    {
        name: "Styling",
        visits: [180, 205, 240, 230, 275, 310, 295, 330, 365, 350, 395, 430],
    },
    {
        name: "Releases",
        visits: [95, 120, 110, 145, 130, 170, 160, 185, 210, 195, 220, 245],
    },
];

export function DataTableScrollHintDemo(): JSX.Element {
    const table = useDataTable({
        rows: pages,
        idOf: (page) => page.name,
        columns: [
            {
                id: "name",
                header: "Page",
                width: 130,
                pin: "start",
                draw: (page) => (
                    <span className="font-medium">{page.name}</span>
                ),
            },
            ...months.map((month, at) => ({
                id: month,
                header: month,
                width: 110,
                alignEnd: true,
                text: (page: (typeof pages)[number]) =>
                    page.visits[at]?.toLocaleString("en") ?? "",
            })),
        ],
    });

    return (
        <DataTable
            table={table}
            caption="Visits of each page by month"
            scrollHint
        />
    );
}
