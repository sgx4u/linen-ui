"use client";

import { type JSX, useState } from "react";
import { FileTextIcon, SearchIcon, SearchXIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyActions,
    EmptyDescription,
    EmptyIcon,
    EmptyTitle,
} from "@/components/ui/empty";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const PAGES = [
    { name: "Installation", href: "/docs/installation" },
    { name: "Components", href: "/docs/components" },
    { name: "Styling", href: "/docs/styling" },
    { name: "Commands", href: "/docs/commands" },
    { name: "Releases", href: "/docs/releases" },
];

export function EmptySearchDemo(): JSX.Element {
    const [words, setWords] = useState("stylling");
    const found = PAGES.filter(({ name }) =>
        name.toLowerCase().includes(words.trim().toLowerCase()),
    );

    return (
        <div className="w-full max-w-md rounded-xl border p-6">
            <InputGroup>
                <InputGroupAddon>
                    <SearchIcon aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                    type="search"
                    aria-label="Search the docs"
                    placeholder="Search the docs"
                    value={words}
                    onChange={(event) => setWords(event.currentTarget.value)}
                />
            </InputGroup>
            <div className="mbs-3 min-h-60">
                {found.length === 0 ? (
                    <Empty className="min-h-60 justify-center px-4">
                        <EmptyIcon className="rounded-full bg-muted-accent p-3">
                            <SearchXIcon />
                        </EmptyIcon>
                        <EmptyTitle>Nothing found for “{words}”</EmptyTitle>
                        <EmptyDescription>
                            Check the spelling, or try a shorter word.
                        </EmptyDescription>
                        <EmptyActions>
                            <Button size="sm" onClick={() => setWords("styl")}>
                                Try “styl”
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setWords("")}
                            >
                                Clear the search
                            </Button>
                        </EmptyActions>
                    </Empty>
                ) : (
                    <ul>
                        {found.map(({ name, href }) => (
                            <li key={href}>
                                <Link
                                    href={href}
                                    className="flex min-h-8 items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted-accent"
                                >
                                    <FileTextIcon
                                        aria-hidden="true"
                                        className="size-4 text-muted-foreground"
                                    />
                                    {name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
