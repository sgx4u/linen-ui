"use client";

import { type JSX, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { FocusTrap } from "@/components/ui/focus-trap";
import { Image } from "@/components/ui/image";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const ELEMENTS = [
    { name: "Accordion", href: "/docs/elements/accordion" },
    { name: "Button", href: "/docs/elements/button" },
    { name: "Calendar", href: "/docs/elements/calendar" },
    { name: "Card", href: "/docs/elements/card" },
    { name: "Dialog", href: "/docs/elements/dialog" },
    { name: "Drawer", href: "/docs/elements/drawer" },
    { name: "Field", href: "/docs/elements/field" },
];

export function FocusTrapFieldDemo(): JSX.Element {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const found = ELEMENTS.filter(({ name }) =>
        name.toLowerCase().includes(search.trim().toLowerCase()),
    ).slice(0, 4);

    function closeSearch(): void {
        setIsOpen(false);
        setSearch("");
    }

    return (
        <div className="relative h-88 w-full max-w-2xl overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/73.webp`}
                alt="Diamond over a river"
                className="size-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center">
                <Button
                    className={cn(
                        "bg-light text-dark hover:bg-light hover:brightness-95",
                        isOpen && "opacity-0",
                    )}
                    onClick={() => setIsOpen(true)}
                >
                    <SearchIcon aria-hidden="true" />
                    Search the elements
                </Button>
            </div>
            {isOpen && (
                <div className="absolute inset-0 flex justify-center bg-overlay p-4 pbs-10">
                    <FocusTrap
                        role="dialog"
                        aria-modal="true"
                        aria-label="Search the elements"
                        className="h-fit w-full max-w-md rounded-xl bg-background p-3 shadow-lg"
                        onKeyDown={(event) => {
                            if (event.key === "Escape") closeSearch();
                        }}
                    >
                        <div className="flex items-center gap-2">
                            {/* First in the panel, but focus skips it. */}
                            <Button
                                size="icon-sm"
                                variant="ghost"
                                aria-label="Close the search"
                                onClick={closeSearch}
                            >
                                <XIcon aria-hidden="true" />
                            </Button>
                            <InputGroup>
                                <InputGroupAddon>
                                    <SearchIcon
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </InputGroupAddon>
                                <InputGroupInput
                                    autoFocus
                                    name="element-search"
                                    aria-label="Search the elements"
                                    placeholder="Try card"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                />
                            </InputGroup>
                        </div>
                        <ul className="mbs-3">
                            {found.map(({ name, href }) => (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        className="flex min-h-8 items-center rounded-md px-2 py-1 text-sm hover:bg-muted-accent"
                                    >
                                        {name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        {found.length === 0 && (
                            <p className="px-2 py-1 text-sm text-muted-foreground">
                                No element has this name.
                            </p>
                        )}
                    </FocusTrap>
                </div>
            )}
        </div>
    );
}
