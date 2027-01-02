"use client";

import { type JSX, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { RelativeTime } from "@/components/ui/relative-time";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

const PAGES = [
    { page: "Installation", state: "Online", passed: 2 * HOUR, next: 28 * DAY },
    { page: "Styling", state: "Online", passed: 3 * DAY, next: 14 * DAY },
    { page: "Commands", state: "Draft", passed: 20 * DAY, next: 2 * DAY },
];

export function RelativeTimeTableDemo(): JSX.Element {
    const [now] = useState(() => Date.now());

    return (
        <Table aria-label="Pages" scrollHint className="w-full max-w-xl">
            <TableHeader>
                <TableRow>
                    <TableHead>Page</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Changed</TableHead>
                    <TableHead>Next review</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {PAGES.map(({ page, state, passed, next }) => (
                    <TableRow key={page}>
                        <TableCell className="font-medium">{page}</TableCell>
                        <TableCell>
                            <Badge
                                variant={
                                    state === "Online"
                                        ? "success-light"
                                        : "muted-light"
                                }
                            >
                                {state}
                            </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                            <RelativeTime
                                date={now - passed}
                                textStyle="short"
                            />
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                            <RelativeTime date={now + next} textStyle="short" />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
