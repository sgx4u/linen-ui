import type { JSX } from "react";
import { cn } from "linen-ui";

import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const colors = [
    {
        name: "Primary",
        use: "Main color",
        variable: "--primary",
        className: "bg-primary",
    },
    {
        name: "Secondary",
        use: "Accent color",
        variable: "--secondary",
        className: "bg-secondary",
    },
    {
        name: "Success",
        use: "Good news",
        variable: "--success",
        className: "bg-success",
    },
    {
        name: "Danger",
        use: "Problems",
        variable: "--danger",
        className: "bg-danger",
    },
];

export function TableListViewDemo(): JSX.Element {
    return (
        <Table listBelow="mobile" className="max-w-2xl">
            <TableCaption>On a phone, each row is a card.</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead>Color</TableHead>
                    <TableHead>Used for</TableHead>
                    <TableHead>Variable</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {colors.map(({ name, use, variable, className }) => (
                    <TableRow key={name}>
                        <TableCell className="font-medium">
                            <span className="flex items-center gap-1.5">
                                <span
                                    className={cn(
                                        "size-6 rounded-full",
                                        className,
                                    )}
                                />
                                {name}
                            </span>
                        </TableCell>
                        <TableCell>{use}</TableCell>
                        <TableCell>
                            <code className="font-mono text-xs">
                                {variable}
                            </code>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
