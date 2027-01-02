"use client";

import type { JSX } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { TableOfContents } from "@/components/ui/table-of-contents";

const ITEMS = [
    { id: "faq-own-code", label: "Is the code mine?" },
    { id: "faq-updates", label: "Updates" },
    { id: "faq-rtl", label: "Right to left" },
    { id: "faq-help", label: "Getting help" },
];

const ANSWERS = [
    "Yes. A component is copied into your project as source files that you own.",
    "Run update for a newer version. It keeps the files that you changed.",
    "Set the direction on the page and every component is mirrored.",
    "Open an issue on the repository of the library and describe what you see.",
];

export function TableOfContentsItemsDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <TableOfContents aria-label="Questions" items={ITEMS} />
            <ScrollArea label="Answers" className="h-48 rounded-xl border">
                <div className="p-6">
                    {ITEMS.map(({ id, label }, index) => (
                        <section key={id} id={id} className="pb-8">
                            <h3 className="text-sm font-semibold">{label}</h3>
                            <p className="text-sm text-muted-foreground">
                                {ANSWERS[index]}
                            </p>
                        </section>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
