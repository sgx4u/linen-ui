import type { JSX } from "react";
import Link from "next/link";

import { ShowMore } from "@/components/ui/show-more";

const PAGES = [
    ["Get started", "/docs"],
    ["Installation", "/docs/installation"],
    ["Components", "/docs/components"],
    ["Styling", "/docs/styling"],
    ["Configuration", "/docs/configuration"],
    ["Commands", "/docs/commands"],
    ["Releases", "/docs/releases"],
] as const;

export function CollapsibleShowMoreHeightDemo(): JSX.Element {
    return (
        <ShowMore
            height={140}
            labels={{ more: "Show all pages", less: "Show fewer pages" }}
            className="max-w-xs"
        >
            <ul className="m-0 flex list-none flex-col gap-0.5 ps-0 text-sm">
                {PAGES.map(([name, href]) => (
                    <li key={href}>
                        <Link
                            href={href}
                            className="flex min-h-8 items-center rounded-md px-2 py-1 -outline-offset-2 hover:bg-muted-accent"
                        >
                            {name}
                        </Link>
                    </li>
                ))}
            </ul>
        </ShowMore>
    );
}
