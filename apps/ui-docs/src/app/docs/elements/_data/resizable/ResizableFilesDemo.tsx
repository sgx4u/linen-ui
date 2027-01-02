"use client";

import { type JSX, useState } from "react";
import { FileCodeIcon, FileTextIcon, PaletteIcon } from "lucide-react";

import { cn } from "linen-ui";

import {
    Resizable,
    ResizableHandle,
    ResizablePanel,
} from "@/components/ui/resizable";

const FILES = [
    {
        name: "page.tsx",
        icon: FileCodeIcon,
        text: 'import { Button } from "@/components/ui/button";\n\nexport default function Page() {\n    return <Button>Get started</Button>;\n}',
    },
    {
        name: "theme.css",
        icon: PaletteIcon,
        text: ":root {\n    --radius: 0.5rem;\n    --color-primary: black;\n}",
    },
    {
        name: "readme.md",
        icon: FileTextIcon,
        text: "# My app\n\nBuilt with Linen UI.\nAdd a component with one command.",
    },
];

export function ResizableFilesDemo(): JSX.Element {
    const [active, setActive] = useState("page.tsx");

    return (
        <Resizable
            size={40}
            min={25}
            max={60}
            className="h-56 w-full max-w-xl overflow-hidden rounded-xl border"
        >
            {/* The icons hide when the panel gets narrow. */}
            <ResizablePanel className="@container space-y-0.5 p-1">
                {FILES.map(({ name, icon: Icon }) => (
                    <button
                        key={name}
                        type="button"
                        aria-current={active === name || undefined}
                        className={cn(
                            "flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-[calc(var(--radius-xl)-5px)] px-2 py-1 text-sm -outline-offset-2 hover:bg-muted-accent",
                            active === name && "bg-muted-light",
                        )}
                        onClick={() => setActive(name)}
                    >
                        <Icon
                            className="hidden size-4 shrink-0 @[7rem]:block"
                            aria-hidden="true"
                        />
                        <span className="truncate">{name}</span>
                    </button>
                ))}
            </ResizablePanel>
            <ResizableHandle aria-label="Resize the file list" />
            <ResizablePanel>
                <pre className="w-max p-3 font-mono text-xs">
                    {FILES.find(({ name }) => name === active)?.text}
                </pre>
            </ResizablePanel>
        </Resizable>
    );
}
