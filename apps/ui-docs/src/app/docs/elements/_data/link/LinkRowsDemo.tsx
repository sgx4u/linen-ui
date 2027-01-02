"use client";

import type { JSX } from "react";
import NextLink from "next/link";
import {
    ChevronRightIcon,
    DownloadIcon,
    PaletteIcon,
    TerminalIcon,
} from "lucide-react";

import { Link } from "@/components/ui/link";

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

export function LinkRowsDemo(): JSX.Element {
    return (
        <ul className="flex w-full max-w-md flex-col gap-2">
            {GUIDES.map(({ title, text, href, icon }) => (
                <li key={href}>
                    {/* The link of the router keeps the page from loading again. */}
                    <Link asChild>
                        <NextLink
                            href={href}
                            className="group flex items-center gap-2 rounded-xl bg-muted-accent p-3 transition-colors hover:bg-muted-light"
                        >
                            <span
                                className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background *:size-5"
                                aria-hidden="true"
                            >
                                {icon}
                            </span>
                            <span className="min-w-0 flex-1 text-sm">
                                <span className="block font-medium">
                                    {title}
                                </span>
                                <span className="block text-muted-foreground">
                                    {text}
                                </span>
                            </span>
                            <ChevronRightIcon
                                className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                                aria-hidden="true"
                            />
                        </NextLink>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
