import type { JSX } from "react";

import { Sparkline } from "@/components/ui/chart";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

/** Example views of the pages of a docs site over eight weeks. */
const pages = [
    { name: "Getting started", values: [40, 52, 49, 61, 70, 68, 81, 92] },
    { name: "Theme guide", values: [66, 61, 63, 54, 49, 52, 43, 38] },
    { name: "Release notes", values: [30, 44, 28, 47, 33, 49, 31, 45] },
    { name: "Form examples", values: [22, 22, 22, 22, 22, 22, 22, 22] },
];

export function ChartSparklineTableDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg">
            <Table aria-label="Views of your docs pages">
                <TableHeader>
                    <TableRow>
                        <TableHead>Page</TableHead>
                        <TableHead>Last 8 weeks</TableHead>
                        <TableHead className="text-end">This week</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {pages.map(({ name, values }) => (
                        <TableRow key={name}>
                            <TableCell>{name}</TableCell>
                            <TableCell>
                                <Sparkline
                                    label={`Views of ${name}: from ${values[0]} to ${values.at(-1)}`}
                                    values={values}
                                    showLast
                                    className="h-6"
                                />
                            </TableCell>
                            <TableCell className="text-end tabular-nums">
                                {values.at(-1)}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
