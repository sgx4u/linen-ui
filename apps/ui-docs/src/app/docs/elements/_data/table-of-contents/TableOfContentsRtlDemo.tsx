"use client";

import { type JSX, useRef } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { TableOfContents } from "@/components/ui/table-of-contents";

const SECTIONS = [
    { id: "rtl-start", title: "مقدمة" },
    { id: "rtl-install", title: "التثبيت" },
    { id: "rtl-theme", title: "المظهر" },
    { id: "rtl-help", title: "المساعدة" },
];

export function TableOfContentsRtlDemo(): JSX.Element {
    const article = useRef<HTMLDivElement>(null);

    return (
        <div
            dir="rtl"
            lang="ar"
            className="flex w-full max-w-md flex-col gap-6 mobile:flex-row"
        >
            <TableOfContents
                aria-label="المحتويات"
                container={article}
                className="mobile:w-28 mobile:shrink-0"
            />
            <ScrollArea
                ref={article}
                label="دليل"
                className="h-48 min-w-0 flex-1 pe-4"
            >
                {SECTIONS.map(({ id, title }) => (
                    <section key={id} className="pb-8">
                        <h3 id={id} className="text-sm font-semibold">
                            {title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            كل مكوّن ينسخ إلى مشروعك، ويتبع ألوان المظهر واتجاه
                            الصفحة.
                        </p>
                    </section>
                ))}
            </ScrollArea>
        </div>
    );
}
