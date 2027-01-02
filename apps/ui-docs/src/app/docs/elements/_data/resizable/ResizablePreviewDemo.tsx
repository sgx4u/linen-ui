"use client";

import { type JSX, useState } from "react";
import { BlocksIcon, BotIcon, PaletteIcon } from "lucide-react";

import {
    Resizable,
    ResizableHandle,
    ResizablePanel,
} from "@/components/ui/resizable";

const CARDS = [
    { name: "Components", icon: BlocksIcon },
    { name: "Themes", icon: PaletteIcon },
    { name: "Agents", icon: BotIcon },
];

export function ResizablePreviewDemo(): JSX.Element {
    const [size, setSize] = useState(85);

    return (
        <Resizable
            size={size}
            min={45}
            max={95}
            onResize={setSize}
            className="h-60 w-full max-w-xl overflow-hidden rounded-xl border bg-muted-accent"
        >
            <ResizablePanel className="@container bg-background">
                <div className="grid grid-cols-1 gap-4 p-3 @xs:grid-cols-3">
                    {CARDS.map(({ name, icon: Icon }) => (
                        <div
                            key={name}
                            className="flex items-center gap-1.5 rounded-md border p-3 text-sm @max-[9rem]:justify-center @xs:h-28 @xs:flex-col @xs:justify-center"
                        >
                            <Icon
                                className="size-5 shrink-0 @max-[9rem]:hidden"
                                aria-hidden="true"
                            />
                            <span className="max-w-full truncate @max-[9rem]:text-xs">
                                {name}
                            </span>
                        </div>
                    ))}
                </div>
                <p className="px-3 pbe-3 text-center text-sm tabular-nums">
                    {Math.round(size)}% wide
                </p>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize the preview" />
            <ResizablePanel />
        </Resizable>
    );
}
