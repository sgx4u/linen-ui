"use client";

import type { JSX } from "react";
import {
    BellIcon,
    CalendarIcon,
    ChartPieIcon,
    ImageIcon,
    ListTreeIcon,
    type LucideIcon,
    MessageSquareIcon,
    PanelLeftIcon,
} from "lucide-react";

import {
    DataTable,
    DataTableSearch,
    useDataTable,
} from "@/components/ui/data-table";
import { Link } from "@/components/ui/link";

type ElementType = {
    readonly name: string;
    readonly icon: LucideIcon;
    readonly use: string;
    readonly href: string;
};

const elements: readonly ElementType[] = [
    {
        name: "Calendar",
        icon: CalendarIcon,
        use: "Choose a day or a range",
        href: "/docs/elements/calendar",
    },
    {
        name: "Chart",
        icon: ChartPieIcon,
        use: "Show numbers as a picture",
        href: "/docs/elements/chart",
    },
    {
        name: "Chat",
        icon: MessageSquareIcon,
        use: "Talk to an agent",
        href: "/docs/elements/chat",
    },
    {
        name: "File Tree",
        icon: ListTreeIcon,
        use: "Browse folders and files",
        href: "/docs/elements/file-tree",
    },
    {
        name: "Gallery",
        icon: ImageIcon,
        use: "Show many pictures together",
        href: "/docs/elements/gallery",
    },
    {
        name: "Sidebar",
        icon: PanelLeftIcon,
        use: "Move between the pages of an app",
        href: "/docs/elements/sidebar",
    },
    {
        name: "Toast",
        icon: BellIcon,
        use: "Tell that something is done",
        href: "/docs/elements/toast",
    },
];

export function DataTableSearchDemo(): JSX.Element {
    const table = useDataTable({
        rows: elements,
        idOf: (element) => element.href,
        columns: [
            {
                id: "name",
                header: "Element",
                value: (element) => element.name,
                draw: ({ name, icon: Icon }) => (
                    <span className="flex items-center gap-1.5 font-medium">
                        <Icon
                            aria-hidden="true"
                            className="size-4 text-muted-foreground"
                        />
                        {name}
                    </span>
                ),
            },
            {
                id: "use",
                header: "Used to",
                value: (element) => element.use,
            },
            {
                id: "docs",
                header: "Docs",
                draw: (element) => (
                    <Link
                        href={element.href}
                        aria-label={`Read about ${element.name}`}
                    >
                        Read
                    </Link>
                ),
            },
        ],
    });

    return (
        <div className="flex w-full flex-col gap-3">
            <DataTableSearch
                table={table}
                label="Search elements"
                className="max-w-60"
            />
            <DataTable
                table={table}
                caption="Elements and what they are used for"
                empty="No element found"
                scrollHint
            />
        </div>
    );
}
