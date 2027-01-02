"use client";

import { type JSX, useState } from "react";

import {
    DualListbox,
    DualListboxActions,
    DualListboxHeading,
    DualListboxList,
    DualListboxPanel,
} from "@/components/ui/dual-listbox";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const COLUMNS = ["Page", "Author", "Status", "Updated", "Topic", "Length"];

const PAGES = [
    {
        Page: "Dark mode",
        Author: "Theme Designer",
        Status: "Live",
        Updated: "Dec 28",
        Topic: "Styling",
        Length: "6 min",
    },
    {
        Page: "Add a component",
        Author: "Docs Writer",
        Status: "Live",
        Updated: "Dec 21",
        Topic: "Setup",
        Length: "3 min",
    },
    {
        Page: "Right to left",
        Author: "Page Builder",
        Status: "Draft",
        Updated: "Dec 30",
        Topic: "Layout",
        Length: "8 min",
    },
];

export function DualListboxColumnsDemo(): JSX.Element {
    const [chosen, setChosen] = useState<readonly string[]>([
        "Page",
        "Status",
        "Updated",
    ]);
    const columns = COLUMNS.filter((column) => chosen.includes(column));

    return (
        <div className="w-full max-w-2xl space-y-6">
            <DualListbox
                label="Columns of the table"
                options={COLUMNS}
                value={chosen}
                onValueChange={setChosen}
            >
                <DualListboxPanel side="source">
                    <DualListboxHeading>Hidden</DualListboxHeading>
                    <DualListboxList label="Hidden" className="h-44" />
                </DualListboxPanel>
                <DualListboxActions />
                <DualListboxPanel side="destination">
                    <DualListboxHeading>Shown</DualListboxHeading>
                    <DualListboxList label="Shown" className="h-44" />
                </DualListboxPanel>
            </DualListbox>

            {columns.length === 0 ? (
                <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Show a column to see the table.
                </p>
            ) : (
                <Table aria-label="Pages">
                    <TableHeader>
                        <TableRow>
                            {columns.map((column) => (
                                <TableHead key={column}>{column}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {PAGES.map((page) => (
                            <TableRow key={page.Page}>
                                {columns.map((column) => (
                                    <TableCell key={column}>
                                        {page[column as keyof typeof page]}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
        </div>
    );
}
