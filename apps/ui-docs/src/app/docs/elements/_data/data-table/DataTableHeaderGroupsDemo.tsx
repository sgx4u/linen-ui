import type { JSX } from "react";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const colors = [
    {
        name: "Page",
        light: ["#ffffff", "#262626"],
        dark: ["#141414", "#f0f0f0"],
    },
    {
        name: "Primary",
        light: ["#27272a", "#ffffff"],
        dark: ["#e4e4e7", "#141414"],
    },
    {
        name: "Secondary",
        light: ["#4f46e5", "#ffffff"],
        dark: ["#818cf8", "#1e1a4d"],
    },
    {
        name: "Muted",
        light: ["#d4d4d4", "#525252"],
        dark: ["#404040", "#aeaeae"],
    },
];

export function DataTableHeaderGroupsDemo(): JSX.Element {
    return (
        <Table
            aria-label="Colors of both themes"
            scrollHint
            className="rounded-md border"
        >
            <TableHeader>
                <TableRow>
                    <TableHead rowSpan={2} className="border-e">
                        Color
                    </TableHead>
                    <TableHead
                        colSpan={2}
                        scope="colgroup"
                        align="center"
                        className="border-e"
                    >
                        Light theme
                    </TableHead>
                    <TableHead colSpan={2} scope="colgroup" align="center">
                        Dark theme
                    </TableHead>
                </TableRow>
                <TableRow>
                    <TableHead>Fill</TableHead>
                    <TableHead className="border-e">Text</TableHead>
                    <TableHead>Fill</TableHead>
                    <TableHead>Text</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {colors.map(({ name, light, dark }) => (
                    <TableRow key={name}>
                        <TableCell className="border-e font-medium">
                            {name}
                        </TableCell>
                        {[...light, ...dark].map((color, at) => (
                            <TableCell
                                key={at}
                                className={at === 1 ? "border-e" : ""}
                            >
                                <span className="flex items-center gap-1.5 tabular-nums">
                                    <span
                                        aria-hidden="true"
                                        className="size-5 shrink-0 rounded-full border"
                                        style={{ backgroundColor: color }}
                                    />
                                    {color}
                                </span>
                            </TableCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
