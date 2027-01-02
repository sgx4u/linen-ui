"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import {
    ArrowDownIcon,
    ArrowUpIcon,
    ArrowUpRightIcon,
    CalendarDaysIcon,
    ChevronsUpDownIcon,
    ListCollapseIcon,
    MousePointerClickIcon,
    PanelsTopLeftIcon,
    PictureInPicture2Icon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const components = [
    {
        name: "Accordion",
        text: "Opens and closes sections",
        group: "Display",
        keys: ["Enter", "Space"],
        icon: ListCollapseIcon,
        href: "/docs/elements/accordion",
    },
    {
        name: "Button",
        text: "Starts an action",
        group: "Forms",
        keys: ["Enter", "Space"],
        icon: MousePointerClickIcon,
        href: "/docs/elements/button",
    },
    {
        name: "Calendar",
        text: "Picks a day",
        group: "Forms",
        keys: ["Arrows", "Enter"],
        icon: CalendarDaysIcon,
        href: "/docs/elements/calendar",
    },
    {
        name: "Dialog",
        text: "Asks before going on",
        group: "Overlay",
        keys: ["Tab", "Esc"],
        icon: PictureInPicture2Icon,
        href: "/docs/elements/dialog",
    },
    {
        name: "Tabs",
        text: "Switches between panels",
        group: "Navigation",
        keys: ["Arrows"],
        icon: PanelsTopLeftIcon,
        href: "/docs/elements/tabs",
    },
];

const columns = [
    { key: "name", label: "Name" },
    { key: "group", label: "Group" },
] as const;

export function TableDefaultDemo(): JSX.Element {
    const [sort, setSort] = useState<{ key: "name" | "group"; down: boolean }>({
        key: "name",
        down: false,
    });

    const rows = components.toSorted(
        (first, second) =>
            first[sort.key].localeCompare(second[sort.key]) *
            (sort.down ? -1 : 1),
    );

    return (
        <Table aria-label="Components and their keys">
            <TableHeader>
                <TableRow>
                    {columns.map(({ key, label }) => {
                        const active = sort.key === key;
                        const direction = sort.down
                            ? "descending"
                            : "ascending";
                        const Icon = !active
                            ? ChevronsUpDownIcon
                            : sort.down
                              ? ArrowDownIcon
                              : ArrowUpIcon;

                        return (
                            <TableHead
                                key={key}
                                aria-sort={active ? direction : undefined}
                            >
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="-ms-3"
                                    onClick={() =>
                                        setSort({
                                            key,
                                            down: active && !sort.down,
                                        })
                                    }
                                >
                                    {label}
                                    <Icon aria-hidden="true" />
                                </Button>
                            </TableHead>
                        );
                    })}
                    <TableHead className="hidden tablet:table-cell">
                        Keyboard
                    </TableHead>
                    <TableHead align="end">
                        <span className="sr-only">Docs</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map(({ name, text, group, keys, icon: Icon, href }) => (
                    <TableRow
                        key={name}
                        className="transition-colors hover:bg-muted-accent"
                    >
                        <TableCell>
                            <div className="flex items-center gap-2">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted-accent max-[23rem]:hidden">
                                    <Icon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div>
                                    <p className="font-medium">{name}</p>
                                    <p className="hidden text-muted-foreground mobile:block">
                                        {text}
                                    </p>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell>
                            <Badge variant="primary-light">{group}</Badge>
                        </TableCell>
                        <TableCell className="hidden tablet:table-cell">
                            <div className="flex gap-2">
                                {keys.map((key) => (
                                    <kbd
                                        key={key}
                                        className="rounded-md border px-2 py-0.5 text-xs"
                                    >
                                        {key}
                                    </kbd>
                                ))}
                            </div>
                        </TableCell>
                        <TableCell align="end">
                            <Button asChild size="icon-sm" variant="ghost">
                                <Link href={href} aria-label={`Open ${name}`}>
                                    <ArrowUpRightIcon aria-hidden="true" />
                                </Link>
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
