"use client";

import type { JSX } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { OverflowList } from "@/components/ui/overflow-list";

const PAGES = [
    { name: "Get started", href: "/docs" },
    { name: "Installation", href: "/docs/installation" },
    { name: "Components", href: "/docs/components" },
    { name: "Styling", href: "/docs/styling" },
    { name: "Configuration", href: "/docs/configuration" },
    { name: "Commands", href: "/docs/commands" },
    { name: "Releases", href: "/docs/releases" },
];

export function OverflowListLinksDemo(): JSX.Element {
    return (
        <nav
            aria-label="Documentation"
            className="w-full max-w-lg border-b pb-2"
        >
            <OverflowList
                gap="xs"
                items={PAGES}
                getKey={({ href }) => href}
                labels={{ panel: "More pages" }}
                renderItem={({ name, href }) => (
                    <Button asChild variant="ghost" size="sm">
                        <Link href={href}>{name}</Link>
                    </Button>
                )}
                renderOverflow={(pages, close) => (
                    <ul className="m-0 flex w-44 list-none flex-col ps-0">
                        {pages.map(({ name, href }) => (
                            <li key={href}>
                                <Link
                                    href={href}
                                    onClick={close}
                                    className="flex min-h-8 items-center rounded-md px-2 py-1 text-sm -outline-offset-2 hover:bg-muted-accent"
                                >
                                    {name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            />
        </nav>
    );
}
