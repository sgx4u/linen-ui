"use client";

import { type JSX, useState } from "react";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const densities = [
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Default" },
    { value: "spacious", label: "Spacious" },
] as const;

const rows = [
    {
        page: "Installation",
        covers: "Set up a project",
        goodFor: "New projects",
    },
    { page: "Styling", covers: "Colors and corners", goodFor: "Your own look" },
    { page: "Commands", covers: "Add and update", goodFor: "Everyday work" },
    { page: "Releases", covers: "What changed", goodFor: "Updates" },
];

export function TableDensityDemo(): JSX.Element {
    const [density, setDensity] =
        useState<(typeof densities)[number]["value"]>("comfortable");

    return (
        <div className="flex w-full max-w-2xl flex-col items-center gap-6">
            <div className="flex justify-center">
                <ToggleGroup
                    label="Density of the table"
                    value={[density]}
                    onValueChange={([next]) => {
                        const found = densities.find(
                            ({ value }) => value === next,
                        );
                        if (found) setDensity(found.value);
                    }}
                >
                    {densities.map(({ value, label }) => (
                        <ToggleGroupItem key={value} value={value} size="md">
                            {label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>

            <Table density={density} aria-label="Pages of the docs">
                <TableHeader>
                    <TableRow>
                        <TableHead>Page</TableHead>
                        <TableHead>Covers</TableHead>
                        <TableHead className="hidden mobile:table-cell">
                            Good for
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map(({ page, covers, goodFor }) => (
                        <TableRow key={page}>
                            <TableCell className="font-medium">
                                {page}
                            </TableCell>
                            <TableCell>{covers}</TableCell>
                            <TableCell className="hidden mobile:table-cell">
                                {goodFor}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
