"use client";

import { type JSX, useRef, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { name: "House by the lake", file: "55.webp" },
    { name: "Red maple forest", file: "46.webp" },
    { name: "Cherry blossom", file: "32.webp" },
    { name: "House across the lake", file: "54.webp" },
    { name: "Round green leaves", file: "12.webp" },
    { name: "Red flower at night", file: "6.webp" },
];

export function InputGroupDefaultDemo(): JSX.Element {
    const field = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const found = PICTURES.filter(({ name }) =>
        name.toLowerCase().includes(query.trim().toLowerCase()),
    );

    return (
        <div className="w-full max-w-lg space-y-6">
            <InputGroup size="lg">
                <InputGroupAddon>
                    <SearchIcon className="size-5" aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                    ref={field}
                    name="input-group-search"
                    aria-label="Search the pictures"
                    placeholder="Try lake or forest"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <InputGroupAddon place="end">
                    {query === "" ? (
                        <KeyboardShortcut
                            keys="/"
                            variant="filled"
                            onTrigger={() => field.current?.focus()}
                        />
                    ) : (
                        <>
                            <span role="status">{found.length} found</span>
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Clear the search"
                                onClick={() => {
                                    setQuery("");
                                    field.current?.focus();
                                }}
                            >
                                <XIcon className="size-4" aria-hidden="true" />
                            </Button>
                        </>
                    )}
                </InputGroupAddon>
            </InputGroup>
            <ul className="grid min-h-60 grid-cols-2 content-start gap-4 mobile:grid-cols-3">
                {found.map(({ name, file }) => (
                    <li key={name} className="space-y-1.5">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                            alt=""
                            className="aspect-video w-full rounded-md"
                        />
                        <p className="text-sm">{name}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
}
