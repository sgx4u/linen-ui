"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import {
    ArrowRightIcon,
    ChevronsDownUpIcon,
    ChevronsUpDownIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    TreeItem,
    TreeItemContent,
    TreeItemTrigger,
    TreeView,
} from "@/components/ui/tree-view";

const SECTIONS = [
    {
        name: "Introduction",
        pages: [
            { href: "/docs", title: "Get Started" },
            { href: "/docs/roadmap", title: "Roadmap" },
            { href: "/docs/releases", title: "Releases" },
        ],
    },
    {
        name: "Setup",
        pages: [
            { href: "/docs/installation", title: "Installation" },
            { href: "/docs/commands", title: "Commands" },
            { href: "/docs/styling", title: "Styling" },
        ],
    },
    {
        name: "Elements",
        pages: [
            { href: "/docs/elements/file-tree", title: "File Tree" },
            { href: "/docs/elements/list", title: "List" },
            { href: "/docs/elements/sidebar", title: "Sidebar" },
        ],
    },
];

const SECTION_NAMES = SECTIONS.map(({ name }) => name);
const PAGES = SECTIONS.flatMap(({ pages }) => pages);

export function TreeViewOpenAllDemo(): JSX.Element {
    const [expanded, setExpanded] = useState<readonly string[]>(["Setup"]);
    const [href, setHref] = useState("/docs/styling");
    const page = PAGES.find((one) => one.href === href);

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        setExpanded(SECTION_NAMES);
                    }}
                >
                    <ChevronsUpDownIcon aria-hidden="true" />
                    Open all
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        setExpanded([]);
                    }}
                >
                    <ChevronsDownUpIcon aria-hidden="true" />
                    Close all
                </Button>
            </div>
            <TreeView
                label="Pages of the docs"
                expanded={expanded}
                onExpandedChange={setExpanded}
                value={[href]}
                onValueChange={([next]) => {
                    // A section only opens and closes.
                    if (next?.startsWith("/")) setHref(next);
                }}
            >
                {SECTIONS.map(({ name, pages }) => (
                    <TreeItem key={name} value={name}>
                        <TreeItemTrigger className="font-medium">
                            {name}
                        </TreeItemTrigger>
                        <TreeItemContent>
                            {pages.map((one) => (
                                <TreeItem key={one.href} value={one.href}>
                                    <TreeItemTrigger>
                                        {one.title}
                                    </TreeItemTrigger>
                                </TreeItem>
                            ))}
                        </TreeItemContent>
                    </TreeItem>
                ))}
            </TreeView>
            <Button asChild size="sm" className="self-start">
                <Link href={href}>
                    Go to {page?.title}
                    <ArrowRightIcon aria-hidden="true" />
                </Link>
            </Button>
        </div>
    );
}
