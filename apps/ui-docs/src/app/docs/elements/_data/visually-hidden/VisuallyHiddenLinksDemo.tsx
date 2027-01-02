"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import { DownloadIcon, PaletteIcon, TerminalIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Switch } from "@/components/ui/switch";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

const GUIDES = [
    {
        title: "Installation",
        text: "Add the library to a project.",
        href: "/docs/installation",
        icon: <DownloadIcon />,
    },
    {
        title: "Styling",
        text: "Change the colors and corners.",
        href: "/docs/styling",
        icon: <PaletteIcon />,
    },
    {
        title: "Commands",
        text: "Add and update components.",
        href: "/docs/commands",
        icon: <TerminalIcon />,
    },
];

export function VisuallyHiddenLinksDemo(): JSX.Element {
    const [isShown, setIsShown] = useState(false);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <ul className="flex flex-col divide-y divide-border">
                {GUIDES.map(({ title, text, href, icon }) => (
                    <li key={href} className="flex gap-2 py-3 first:pt-0">
                        <span
                            className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted-accent *:size-4"
                            aria-hidden="true"
                        >
                            {icon}
                        </span>
                        <div className="min-w-0 text-sm">
                            <p className="font-medium">{title}</p>
                            <p className="text-muted-foreground">{text}</p>
                            <Link
                                href={href}
                                className="relative mt-1.5 inline-block rounded-md font-medium underline underline-offset-4 outline-offset-2 outline-primary focus-visible:outline-2"
                            >
                                Read more{" "}
                                <VisuallyHidden
                                    className={cn(
                                        isShown &&
                                            "not-sr-only rounded-md bg-warn px-1 text-warn-foreground",
                                    )}
                                >
                                    about {title}
                                </VisuallyHidden>
                            </Link>
                        </div>
                    </li>
                ))}
            </ul>
            <Switch
                label="Show the hidden words"
                checked={isShown}
                onCheckedChange={setIsShown}
            />
        </div>
    );
}
