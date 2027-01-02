"use client";

import { useState, type JSX } from "react";
import { Palette } from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import {
    FloatingWindow,
    FloatingWindowBody,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowMaximize,
    FloatingWindowMinimize,
    FloatingWindowTitle,
    FloatingWindowTrigger,
} from "@/components/ui/floating-window";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const COLORS = [
    { name: "Primary", tone: "bg-primary", text: "text-primary-foreground" },
    { name: "Success", tone: "bg-success", text: "text-success-foreground" },
    { name: "Warn", tone: "bg-warn", text: "text-warn-foreground" },
    { name: "Danger", tone: "bg-danger", text: "text-danger-foreground" },
];

export function FloatingWindowDefaultDemo(): JSX.Element {
    const [section, setSection] = useState<HTMLDivElement | null>(null);
    const [color, setColor] = useState(COLORS[0]!);

    return (
        <div
            ref={setSection}
            className="isolate h-112 w-full max-w-3xl overflow-hidden rounded-xl border"
        >
            <FloatingWindow
                defaultOpen
                section={section}
                defaultPosition={{ x: 360, y: 120 }}
                defaultSize={{ width: 320, height: 196 }}
            >
                <div className="flex h-13 items-center justify-between border-b px-6">
                    <p className="text-sm font-semibold">Linen UI docs</p>
                    <FloatingWindowTrigger variant="outline" size="sm">
                        <Palette aria-hidden="true" />
                        Theme notes
                    </FloatingWindowTrigger>
                </div>
                <div className="p-6">
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/18.webp`}
                        alt="Soft green leaves on a branch"
                        className="h-48 w-full rounded-md object-cover"
                        loading="eager"
                    />
                    <p className="mbs-3 text-lg leading-6 font-semibold">
                        Getting started
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Add the components you need and make them yours.
                    </p>
                    <Button
                        className={cn("mbs-3", color.tone, color.text)}
                        size="sm"
                    >
                        Read the guide
                    </Button>
                </div>
                <FloatingWindowContent>
                    <FloatingWindowHeader>
                        <FloatingWindowTitle>Theme notes</FloatingWindowTitle>
                        <FloatingWindowMinimize />
                        <FloatingWindowMaximize />
                        <FloatingWindowClose />
                    </FloatingWindowHeader>
                    <FloatingWindowBody>
                        <p className="text-muted-foreground">
                            Try a color on the page behind.
                        </p>
                        <div className="mbs-3 grid grid-cols-2 gap-2">
                            {COLORS.map((one) => (
                                <Button
                                    key={one.name}
                                    variant="outline"
                                    size="sm"
                                    aria-pressed={one === color}
                                    className={cn(
                                        "justify-start",
                                        one === color && "border-primary",
                                    )}
                                    onClick={() => setColor(one)}
                                >
                                    <span
                                        className={cn(
                                            "size-3 rounded-full",
                                            one.tone,
                                        )}
                                        aria-hidden="true"
                                    />
                                    {one.name}
                                </Button>
                            ))}
                        </div>
                    </FloatingWindowBody>
                </FloatingWindowContent>
            </FloatingWindow>
        </div>
    );
}
