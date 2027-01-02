import type { JSX } from "react";

import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const groups = [
    { name: "Main", colors: 6, shades: 5 },
    { name: "Tones", colors: 10, shades: 4 },
    { name: "Base", colors: 11, shades: 1 },
];

const total = groups.reduce(
    (sum, { colors, shades }) => sum + colors * shades,
    0,
);

export function TableFooterDemo(): JSX.Element {
    return (
        <Table
            aria-label="Color variables of the theme"
            className="max-w-lg tabular-nums"
        >
            <TableHeader>
                <TableRow>
                    <TableHead>Group</TableHead>
                    <TableHead align="end">Colors</TableHead>
                    <TableHead align="end">Shades</TableHead>
                    <TableHead align="end">Total</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {groups.map(({ name, colors, shades }) => (
                    <TableRow key={name}>
                        <TableCell>{name}</TableCell>
                        <TableCell align="end">{colors}</TableCell>
                        <TableCell align="end">{shades}</TableCell>
                        <TableCell align="end">{colors * shades}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
            <TableFooter>
                <TableRow className="bg-muted-accent">
                    <TableCell colSpan={3}>Color variables</TableCell>
                    <TableCell align="end">{total}</TableCell>
                </TableRow>
            </TableFooter>
        </Table>
    );
}
