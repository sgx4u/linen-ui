"use client";

import { type JSX, useRef } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { TableOfContents } from "@/components/ui/table-of-contents";

const HEADINGS = [
    { level: 2, id: "nested-tokens", title: "Tokens" },
    { level: 3, id: "nested-colors", title: "Colors" },
    { level: 3, id: "nested-radius", title: "Radius" },
    { level: 2, id: "nested-dark", title: "Dark mode" },
    { level: 3, id: "nested-switch", title: "The switch" },
    { level: 2, id: "nested-motion", title: "Motion" },
] as const;

export function TableOfContentsNestedDemo(): JSX.Element {
    const article = useRef<HTMLDivElement>(null);

    return (
        <div className="flex w-full max-w-lg flex-col gap-6 mobile:flex-row-reverse">
            <TableOfContents
                aria-label="Styling notes contents"
                container={article}
                className="mobile:w-36 mobile:shrink-0"
            />
            <ScrollArea
                ref={article}
                label="Styling notes"
                className="h-64 min-w-0 flex-1 pe-4"
            >
                {HEADINGS.map(({ level, id, title }) => {
                    const Heading = `h${level}` as const;

                    return (
                        <section key={id} className="pb-8">
                            <Heading
                                id={id}
                                className={
                                    level === 2
                                        ? "text-lg leading-6 font-semibold"
                                        : "text-sm font-semibold"
                                }
                            >
                                {title}
                            </Heading>
                            <p className="text-sm text-muted-foreground">
                                Linen UI keeps its look in one stylesheet, so a
                                change there reaches every page at once.
                            </p>
                        </section>
                    );
                })}
            </ScrollArea>
        </div>
    );
}
