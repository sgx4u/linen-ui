"use client";

import { type JSX, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, SearchIcon } from "lucide-react";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Loader } from "@/components/ui/loader";

const GUIDES = [
    { title: "Installation", href: "/docs/installation" },
    { title: "Styling", href: "/docs/styling" },
    { title: "Configuration", href: "/docs/configuration" },
    { title: "Commands", href: "/docs/commands" },
    { title: "Contributing", href: "/docs/contributing" },
    { title: "Releases", href: "/docs/releases" },
    { title: "Roadmap", href: "/docs/roadmap" },
];

export function LoaderSearchDemo(): JSX.Element {
    const [text, setText] = useState("");
    // The words that the results below are for.
    const [searched, setSearched] = useState("");
    const isSearching = text !== searched;
    const found = GUIDES.filter(({ title }) =>
        title.toLowerCase().includes(searched.trim().toLowerCase()),
    );

    // Stands for a real search: it answers a moment after the last letter.
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearched(text);
        }, 900);
        return () => {
            clearTimeout(timer);
        };
    }, [text]);

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <InputGroup>
                <InputGroupAddon>
                    {isSearching ? (
                        <Loader label="Searching" className="size-5" />
                    ) : (
                        <SearchIcon aria-hidden="true" />
                    )}
                </InputGroupAddon>
                <InputGroupInput
                    aria-label="Search the guides"
                    placeholder="Try “con” or “styling”"
                    value={text}
                    onChange={(event) => {
                        setText(event.target.value);
                    }}
                />
            </InputGroup>
            <ul
                className="flex min-h-66 flex-col gap-0.5 transition-opacity data-[searching=true]:opacity-50"
                data-searching={isSearching}
            >
                {found.map(({ title, href }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            className="flex h-9 items-center justify-between rounded-md px-3 text-sm -outline-offset-2 outline-primary hover:bg-muted-accent focus-visible:outline-2"
                        >
                            {title}
                            <ArrowRightIcon
                                className="size-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                        </Link>
                    </li>
                ))}
                {found.length === 0 && (
                    <li className="px-3 py-2 text-sm text-muted-foreground">
                        No guide has this name.
                    </li>
                )}
            </ul>
        </div>
    );
}
