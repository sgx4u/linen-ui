"use client";

import { type JSX, useState } from "react";
import NextLink from "next/link";

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";

const elements = [
    { name: "Button", href: "/docs/elements/button" },
    { name: "Card", href: "/docs/elements/card" },
    { name: "Dialog", href: "/docs/elements/dialog" },
    { name: "Dropdown Menu", href: "/docs/elements/dropdown-menu" },
    { name: "Input", href: "/docs/elements/input" },
    { name: "Table", href: "/docs/elements/table" },
    { name: "Tabs", href: "/docs/elements/tabs" },
    { name: "Tooltip", href: "/docs/elements/tooltip" },
];

/** Shows some links, one under the other. */
function Links({ items }: { readonly items: typeof elements }): JSX.Element {
    return (
        <ul className="divide-y divide-border">
            {items.map(({ name, href }) => (
                <li key={name}>
                    <NextLink
                        href={href}
                        className="block px-3 py-2 text-sm transition-colors hover:bg-muted-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                    >
                        {name}
                    </NextLink>
                </li>
            ))}
        </ul>
    );
}

export function CollapsibleMoreDemo(): JSX.Element {
    const [isOpen, setIsOpen] = useState(false);
    const first = elements.slice(0, 3);
    const rest = elements.slice(3);

    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setIsOpen}
            className="max-w-sm overflow-hidden rounded-xl border"
        >
            <Links items={first} />
            {/* The trigger comes last, so it stays under the whole list. */}
            <CollapsibleContent className="border-t p-0">
                <Links items={rest} />
            </CollapsibleContent>
            <CollapsibleTrigger className="justify-center rounded-none border-t focus-visible:-outline-offset-2">
                {isOpen ? "Show less" : `Show ${rest.length} more`}
            </CollapsibleTrigger>
        </Collapsible>
    );
}
