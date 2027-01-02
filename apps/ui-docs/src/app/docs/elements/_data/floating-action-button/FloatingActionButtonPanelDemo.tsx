"use client";

import { type JSX, useRef, useState } from "react";
import {
    BookOpenIcon,
    CircleQuestionMarkIcon,
    DownloadIcon,
    PaletteIcon,
    TerminalIcon,
    XIcon,
} from "lucide-react";
import Link from "next/link";

import { FloatingActionButton } from "@/components/ui/floating-action-button";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const LINKS = [
    {
        title: "Install the library",
        href: "/docs/installation",
        icon: DownloadIcon,
    },
    { title: "Change the theme", href: "/docs/styling", icon: PaletteIcon },
    { title: "See every command", href: "/docs/commands", icon: TerminalIcon },
    { title: "Read the docs", href: "/docs", icon: BookOpenIcon },
];

export function FloatingActionButtonPanelDemo(): JSX.Element {
    const button = useRef<HTMLElement>(null);
    const [isOpen, setIsOpen] = useState(true);
    const Icon = isOpen ? XIcon : CircleQuestionMarkIcon;

    return (
        <div
            className="h-104 w-full max-w-2xl transform-gpu overflow-hidden rounded-xl"
            onKeyDown={(event) => {
                if (event.key !== "Escape" || !isOpen) return;

                setIsOpen(false);
                // The link that has focus leaves the page.
                button.current?.focus();
            }}
        >
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/61.webp`}
                alt="A calm gray sea"
                className="size-full object-cover"
            />
            <FloatingActionButton
                ref={button}
                aria-label={isOpen ? "Close help" : "Open help"}
                aria-expanded={isOpen}
                onClick={() => setIsOpen(!isOpen)}
            >
                <Icon className="size-6" aria-hidden="true" />
            </FloatingActionButton>
            {isOpen && (
                <section
                    aria-label="Help"
                    className="absolute inset-e-6 bottom-24 w-72 max-w-[calc(100%-3rem)] rounded-xl bg-background p-4 shadow-lg"
                >
                    <div className="pbe-3">
                        <p className="font-semibold">How can we help?</p>
                        <p className="text-sm text-muted-foreground">
                            Most answers are one page away.
                        </p>
                    </div>
                    <ul className="-mx-2">
                        {LINKS.map(({ title, href, icon: LinkIcon }) => (
                            <li key={href}>
                                <Link
                                    href={href}
                                    className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted-accent"
                                >
                                    <LinkIcon
                                        className="size-4 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    {title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
