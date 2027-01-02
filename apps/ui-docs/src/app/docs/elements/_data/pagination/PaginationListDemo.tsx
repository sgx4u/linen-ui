"use client";

import { type JSX, useState } from "react";
import { ArrowUpRightIcon } from "lucide-react";

import { PaginationModule } from "@/components/ui/pagination-module";

const COMPONENTS = [
    {
        name: "Accordion",
        text: "Answers that open in place",
        slug: "accordion",
    },
    { name: "Badge", text: "A short word about something", slug: "badge" },
    { name: "Calendar", text: "Pick a day or a range", slug: "calendar" },
    { name: "Dialog", text: "A window on top of the page", slug: "dialog" },
    { name: "Drawer", text: "A panel to drag", slug: "drawer" },
    { name: "Gallery", text: "Pictures side by side", slug: "gallery" },
    { name: "Message", text: "One bubble of a chat", slug: "message" },
    { name: "Popover", text: "A small panel by a button", slug: "popover" },
    { name: "Select", text: "One choice from a list", slug: "select" },
    { name: "Tabs", text: "Panels that share a place", slug: "tabs" },
    { name: "Tooltip", text: "A short hint", slug: "tooltip" },
];

const PAGE_SIZE = 4;

export function PaginationListDemo(): JSX.Element {
    const [page, setPage] = useState(1);

    const start = (page - 1) * PAGE_SIZE;
    const shown = COMPONENTS.slice(start, start + PAGE_SIZE);

    return (
        <div className="w-full max-w-lg rounded-xl border">
            {/* As high as a full page, so the buttons do not move on the last. */}
            <ul className="min-h-60 divide-y">
                {shown.map(({ name, text, slug }) => (
                    <li key={slug}>
                        <a
                            href={`/docs/elements/${slug}`}
                            className="flex h-15 items-center justify-between gap-2 px-3 text-sm hover:bg-muted-accent"
                        >
                            <span className="flex min-w-0 flex-col">
                                <span className="font-medium">{name}</span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {text}
                                </span>
                            </span>
                            <ArrowUpRightIcon
                                aria-hidden="true"
                                className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
                            />
                        </a>
                    </li>
                ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3">
                <p
                    role="status"
                    className="text-xs text-muted-foreground tabular-nums"
                >
                    {start + 1} to {start + shown.length} of {COMPONENTS.length}
                </p>
                <PaginationModule
                    label="Component pages"
                    count={Math.ceil(COMPONENTS.length / PAGE_SIZE)}
                    page={page}
                    variant="primary-light"
                    onPageChange={setPage}
                />
            </div>
        </div>
    );
}
