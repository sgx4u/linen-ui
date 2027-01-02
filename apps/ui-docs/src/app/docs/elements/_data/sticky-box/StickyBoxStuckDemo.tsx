"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { StickyBox } from "@/components/ui/sticky-box";

const groups = [
    {
        title: "Forms",
        items: [
            { name: "Checkbox", href: "/docs/elements/checkbox" },
            { name: "Input", href: "/docs/elements/input" },
            { name: "Select", href: "/docs/elements/select" },
            { name: "Slider", href: "/docs/elements/slider" },
        ],
    },
    {
        title: "Overlays",
        items: [
            { name: "Dialog", href: "/docs/elements/dialog" },
            { name: "Drawer", href: "/docs/elements/drawer" },
            { name: "Popover", href: "/docs/elements/popover" },
            { name: "Sheet", href: "/docs/elements/sheet" },
            { name: "Tooltip", href: "/docs/elements/tooltip" },
        ],
    },
    {
        title: "Navigation",
        items: [
            { name: "Breadcrumb", href: "/docs/elements/breadcrumb" },
            { name: "Menubar", href: "/docs/elements/menubar" },
            { name: "Pagination", href: "/docs/elements/pagination" },
            { name: "Sidebar", href: "/docs/elements/sidebar" },
            { name: "Tabs", href: "/docs/elements/tabs" },
        ],
    },
];

function Group({ title, items }: (typeof groups)[number]): JSX.Element {
    const [stuck, setStuck] = useState(false);

    return (
        <section>
            <StickyBox onStuckChange={setStuck}>
                <div className="flex items-center justify-between border-b bg-background p-3 transition-shadow in-data-stuck:shadow-md">
                    <h3 className="text-sm font-semibold">{title}</h3>
                    <Badge variant={stuck ? "primary" : "outline"}>
                        {stuck ? "Pinned" : `${items.length} elements`}
                    </Badge>
                </div>
            </StickyBox>

            <ul className="p-1">
                {items.map(({ name, href }) => (
                    <li key={name}>
                        <Link
                            href={href}
                            className="flex min-h-8 items-center justify-between rounded-[calc(var(--radius-xl)-5px)] px-2 py-1 text-sm hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-primary"
                        >
                            {name}
                            <ChevronRightIcon
                                className="size-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function StickyBoxStuckDemo(): JSX.Element {
    return (
        <div className="h-80 w-full max-w-lg overflow-y-auto rounded-xl border">
            {groups.map((group) => (
                <Group key={group.title} {...group} />
            ))}
        </div>
    );
}
