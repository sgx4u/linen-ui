"use client";

import { type JSX, useRef } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { TableOfContents } from "@/components/ui/table-of-contents";

const SECTIONS = [
    { id: "release-added", title: "Added" },
    { id: "release-changed", title: "Changed" },
    { id: "release-fixed", title: "Fixed" },
    { id: "release-removed", title: "Removed" },
];

export function TableOfContentsOffsetDemo(): JSX.Element {
    const article = useRef<HTMLDivElement>(null);

    return (
        <div className="flex w-full max-w-lg flex-col gap-6 mobile:flex-row-reverse">
            <TableOfContents
                aria-label="Release notes contents"
                container={article}
                offset={48}
                className="mobile:w-24 mobile:shrink-0"
            />
            <ScrollArea
                ref={article}
                label="Release notes"
                className="h-64 min-w-0 flex-1 rounded-xl border"
            >
                {/* It covers the top, so `offset` is its height. */}
                <header className="sticky top-0 flex h-12 items-center border-b bg-background px-6 text-sm font-semibold">
                    Release notes
                </header>
                <div className="p-6">
                    {SECTIONS.map(({ id, title }) => (
                        <section key={id} className="pb-8">
                            <h3 id={id} className="text-sm font-semibold">
                                {title}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                What this release of Linen UI brings to the
                                people who build with it.
                            </p>
                        </section>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
