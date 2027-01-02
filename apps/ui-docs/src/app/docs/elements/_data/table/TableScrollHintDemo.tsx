import type { JSX } from "react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const columns = ["Name", "Status", "Import path", "Command", "Docs"];

const rows = [
    { name: "Button", slug: "button", status: "Added" },
    { name: "Dialog", slug: "dialog", status: "Changed" },
    { name: "Tabs", slug: "tabs", status: "Added" },
    { name: "Calendar", slug: "calendar", status: "Not added" },
] as const;

const variants = {
    Added: "success-light",
    Changed: "warn-light",
    "Not added": "muted-light",
} as const;

export function TableScrollHintDemo(): JSX.Element {
    return (
        <Table
            scrollHint
            aria-label="Components in your project"
            className="max-w-2xl whitespace-nowrap"
        >
            <TableHeader>
                <TableRow>
                    {columns.map((column) => (
                        <TableHead key={column}>{column}</TableHead>
                    ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map(({ name, slug, status }) => (
                    <TableRow key={slug}>
                        <TableCell className="font-medium">{name}</TableCell>
                        <TableCell>
                            <Badge variant={variants[status]}>{status}</Badge>
                        </TableCell>
                        <TableCell className="max-w-none font-mono text-xs">
                            @/components/ui/{slug}
                        </TableCell>
                        <TableCell className="max-w-none font-mono text-xs">
                            pnpm dlx linen-ui@latest add {slug}
                        </TableCell>
                        <TableCell>
                            <Link
                                href={`/docs/elements/${slug}`}
                                className="rounded-md underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
                            >
                                Open the page
                            </Link>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
