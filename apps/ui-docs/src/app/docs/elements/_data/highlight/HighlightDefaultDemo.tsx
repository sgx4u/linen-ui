"use client";

import { type JSX, useState } from "react";
import { SearchIcon } from "lucide-react";
import Link from "next/link";

import { Highlight } from "@/components/ui/highlight";
import { Image } from "@/components/ui/image";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { URLS } from "@/constants/url.constant";

const GUIDES = [
    {
        title: "Installation",
        text: "Add the library to your project with one command.",
        href: "/docs/installation",
        file: "115.webp",
    },
    {
        title: "Styling your project",
        text: "Change the colors and corners in one file.",
        href: "/docs/styling",
        file: "1.webp",
    },
    {
        title: "Configuration",
        text: "Choose the folder that holds the files of each element.",
        href: "/docs/configuration",
        file: "76.webp",
    },
    {
        title: "Commands",
        text: "Add an element, or see what changed in a file.",
        href: "/docs/commands",
        file: "111.webp",
    },
    {
        title: "Contributing",
        text: "Report a problem, or send your own change to the project.",
        href: "/docs/contributing",
        file: "144.webp",
    },
];

export function HighlightDefaultDemo(): JSX.Element {
    const [query, setQuery] = useState("project");
    const words = query.trim();
    const found = GUIDES.filter(({ title, text }) =>
        `${title} ${text}`.toLowerCase().includes(words.toLowerCase()),
    );

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <InputGroup>
                <InputGroupAddon>
                    <SearchIcon className="size-4" aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                    name="highlight-search"
                    type="search"
                    aria-label="Search the guides"
                    placeholder="Try file or change"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
            </InputGroup>
            <p role="status" className="text-sm text-muted-foreground">
                {found.length === 0
                    ? "No guide has these words."
                    : `${found.length} of ${GUIDES.length} guides`}
            </p>
            <ul className="flex flex-col gap-0.5">
                {found.map(({ title, text, href, file }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            className="flex items-center gap-2 rounded-xl p-2 hover:bg-muted-accent"
                        >
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                                alt=""
                                className="h-14 w-20 shrink-0 rounded-md object-cover"
                            />
                            <span className="min-w-0">
                                <Highlight
                                    text={title}
                                    query={words}
                                    className="block text-sm font-medium"
                                />
                                <Highlight
                                    text={text}
                                    query={words}
                                    className="block text-sm text-muted-foreground"
                                />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
