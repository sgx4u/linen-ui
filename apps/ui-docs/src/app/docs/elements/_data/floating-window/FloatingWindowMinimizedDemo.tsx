"use client";

import { useState, type JSX } from "react";

import {
    FloatingWindow,
    FloatingWindowBody,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowMinimize,
    FloatingWindowTitle,
    FloatingWindowTrigger,
} from "@/components/ui/floating-window";
import { Textarea } from "@/components/ui/textarea";

export function FloatingWindowMinimizedDemo(): JSX.Element {
    const [section, setSection] = useState<HTMLDivElement | null>(null);

    return (
        <div
            ref={setSection}
            className="isolate grid h-72 w-full max-w-lg place-items-center overflow-hidden rounded-xl bg-muted-light"
        >
            <FloatingWindow
                section={section}
                defaultOpen
                defaultMinimized
                defaultPosition={{ x: 500, y: 250 }}
                defaultSize={{ width: 280, height: 210 }}
            >
                <FloatingWindowTrigger
                    variant="outline"
                    className="bg-background"
                >
                    Draft reply
                </FloatingWindowTrigger>
                <FloatingWindowContent>
                    <FloatingWindowHeader>
                        <FloatingWindowTitle>Draft reply</FloatingWindowTitle>
                        <FloatingWindowMinimize />
                        <FloatingWindowClose />
                    </FloatingWindowHeader>
                    <FloatingWindowBody>
                        <Textarea
                            aria-label="Reply"
                            rows={5}
                            defaultValue="The new guide is ready for review."
                        />
                    </FloatingWindowBody>
                </FloatingWindowContent>
            </FloatingWindow>
        </div>
    );
}
