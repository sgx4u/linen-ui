import type { JSX } from "react";

import { Indicators } from "@/components/ui/indicators";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const SETTINGS = [
    { name: "title", isRequired: true, use: "The name in the browser tab" },
    { name: "path", isRequired: true, use: "The address of the page" },
    { name: "cover", isRequired: false, use: "The picture at the top" },
    { name: "draft", isRequired: false, use: "Hides the page from the menu" },
];

export function IndicatorsTableDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg">
            <Table aria-label="Settings of a page">
                <TableHeader>
                    <TableRow>
                        <TableHead>Setting</TableHead>
                        <TableHead>What it does</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {SETTINGS.map(({ name, isRequired, use }) => (
                        <TableRow key={name}>
                            <TableCell className="font-mono">
                                {name}{" "}
                                {isRequired && <Indicators label="required" />}
                            </TableCell>
                            <TableCell>{use}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
