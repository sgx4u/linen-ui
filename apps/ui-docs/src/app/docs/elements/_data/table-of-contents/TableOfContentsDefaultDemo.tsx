"use client";

import { type JSX, useRef } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { TableOfContents } from "@/components/ui/table-of-contents";

const SECTIONS = [
    {
        id: "guide-install",
        title: "Installation",
        text: "Start with a React 19 app that uses Tailwind CSS 4. The command copies each component you ask for into your own project, so the code is yours to read and change.",
    },
    {
        id: "guide-theme",
        title: "Theme",
        text: "Colors, radius and motion come from theme tokens in your global stylesheet. Change a token and every component follows, in light and in dark.",
    },
    {
        id: "guide-add",
        title: "Add a component",
        text: "Run the add command with a name. Whatever that component needs is copied with it, so a page builds right after.",
    },
    {
        id: "guide-compose",
        title: "Compose a page",
        text: "Put the parts together in your own order. Every part takes the native props of its element, and your class names win over the ones it has.",
    },
    {
        id: "guide-next",
        title: "Next steps",
        text: "Read the styling guide, then look through the components to see what else your app could use.",
    },
];

export function TableOfContentsDefaultDemo(): JSX.Element {
    const article = useRef<HTMLDivElement>(null);

    return (
        <div className="flex w-full max-w-2xl flex-col gap-6 tablet:flex-row-reverse">
            <TableOfContents
                container={article}
                className="tablet:w-44 tablet:shrink-0"
            />
            <ScrollArea
                ref={article}
                label="Getting started guide"
                className="h-80 min-w-0 flex-1 pe-4"
            >
                {SECTIONS.map(({ id, title, text }) => (
                    <section key={id} className="pb-8">
                        <h3 id={id} className="text-lg leading-6 font-semibold">
                            {title}
                        </h3>
                        <p className="text-sm text-muted-foreground">{text}</p>
                    </section>
                ))}
            </ScrollArea>
        </div>
    );
}
