"use client";

import { useState, type JSX } from "react";

import {
    FloatingWindow,
    FloatingWindowBody,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowTitle,
    FloatingWindowTrigger,
} from "@/components/ui/floating-window";

const WINDOWS = [
    { title: "Outline", words: "Installation, styling, components." },
    { title: "Review", words: "The Code Reviewer checks the examples." },
    { title: "Release", words: "The Docs Writer adds the changelog." },
];

export function FloatingWindowStackingDemo(): JSX.Element {
    const [section, setSection] = useState<HTMLDivElement | null>(null);

    return (
        <div
            ref={setSection}
            className="isolate h-80 w-full max-w-lg overflow-hidden rounded-xl bg-muted-light"
        >
            {WINDOWS.map(({ title, words }, index) => (
                <FloatingWindow
                    key={title}
                    section={section}
                    defaultOpen
                    defaultPosition={{
                        x: 24 + index * 90,
                        y: 64 + index * 55,
                    }}
                    defaultSize={{ width: 240, height: 144 }}
                    minHeight={120}
                    minWidth={180}
                >
                    <FloatingWindowTrigger
                        variant="outline"
                        size="sm"
                        className="ms-2 mbs-2 bg-background"
                    >
                        {title}
                    </FloatingWindowTrigger>
                    <FloatingWindowContent>
                        <FloatingWindowHeader>
                            <FloatingWindowTitle>{title}</FloatingWindowTitle>
                            <FloatingWindowClose />
                        </FloatingWindowHeader>
                        <FloatingWindowBody>{words}</FloatingWindowBody>
                    </FloatingWindowContent>
                </FloatingWindow>
            ))}
        </div>
    );
}
