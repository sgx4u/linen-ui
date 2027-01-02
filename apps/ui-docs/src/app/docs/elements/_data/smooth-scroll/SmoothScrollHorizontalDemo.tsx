import type { JSX } from "react";
import Link from "next/link";

import { URLS } from "@/constants/url.constant";

import { SmoothScroll } from "@/components/ui/smooth-scroll";

const pages = [
    {
        name: "Installation",
        text: "Set up your project",
        file: 48,
        href: "/docs/installation",
    },
    {
        name: "Components",
        text: "Everything you can add",
        file: 73,
        href: "/docs/components",
    },
    {
        name: "Styling",
        text: "Colors, radius and fonts",
        file: 78,
        href: "/docs/styling",
    },
    {
        name: "Configuration",
        text: "Folders and options",
        file: 90,
        href: "/docs/configuration",
    },
    {
        name: "Commands",
        text: "Add and update files",
        file: 112,
        href: "/docs/commands",
    },
    {
        name: "Releases",
        text: "What each version brings",
        file: 100,
        href: "/docs/releases",
    },
    {
        name: "Roadmap",
        text: "What comes next",
        file: 68,
        href: "/docs/roadmap",
    },
    {
        name: "Contributing",
        text: "Help with the code",
        file: 50,
        href: "/docs/contributing",
    },
];

export function SmoothScrollHorizontalDemo(): JSX.Element {
    return (
        <SmoothScroll
            role="region"
            aria-label="Docs pages"
            tabIndex={0}
            orientation="horizontal"
            className="w-full scrollbar-thin overflow-x-auto overscroll-contain rounded-xl"
        >
            <ul className="flex w-max gap-4 p-1 pb-4">
                {pages.map(({ name, text, file, href }) => (
                    <li key={name}>
                        <Link
                            href={href}
                            className="group block w-56 space-y-3 rounded-xl border p-2 text-sm hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-primary"
                        >
                            <img
                                src={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                                alt=""
                                className="h-36 w-full rounded-md object-cover"
                            />
                            <span className="block px-2 pb-2">
                                <span className="block font-medium group-hover:underline">
                                    {name}
                                </span>
                                <span className="block text-muted-foreground">
                                    {text}
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </SmoothScroll>
    );
}
