"use client";

import { type JSX, useState } from "react";
import { SearchIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Backdrop } from "@/components/ui/backdrop";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const PAGES = [
    { title: "Installation", href: "/docs/installation" },
    { title: "Styling", href: "/docs/styling" },
    { title: "Backdrop", href: "/docs/elements/backdrop" },
    { title: "Dialog", href: "/docs/elements/dialog" },
    { title: "Drawer", href: "/docs/elements/drawer" },
];

export function BackdropSearchDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const found = PAGES.filter(({ title }) =>
        title.toLowerCase().includes(query.trim().toLowerCase()),
    );

    return (
        <>
            <Backdrop open={open} onClick={() => setOpen(false)} />

            <search
                className={cn("relative w-full max-w-md", open && "z-60")}
                onFocus={() => setOpen(true)}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        setOpen(false);
                    }
                }}
                onKeyDown={(event) => {
                    if (event.key === "Escape") setOpen(false);
                }}
            >
                <InputGroup className="bg-background">
                    <InputGroupAddon>
                        <SearchIcon aria-hidden="true" className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                        type="search"
                        aria-label="Search the docs"
                        placeholder="Search the docs"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setOpen(true);
                        }}
                    />
                </InputGroup>

                {open && (
                    <div
                        className="absolute inset-x-0 top-full mt-1.5 rounded-xl border bg-background p-1 text-start shadow-lg"
                        // Safari does not focus a pressed link, so focus stays in the field.
                        onMouseDown={(event) => event.preventDefault()}
                    >
                        {found.map(({ title, href }) => (
                            <a
                                key={href}
                                href={href}
                                className="flex min-h-8 items-center justify-between gap-2 rounded-[calc(var(--radius-xl)-5px)] px-2 py-1 text-sm hover:bg-muted-accent"
                            >
                                {title}
                                <span className="truncate text-xs text-muted-foreground">
                                    {href}
                                </span>
                            </a>
                        ))}
                        {found.length === 0 && (
                            <p className="px-2 py-1.5 text-sm text-muted-foreground">
                                No page with this name.
                            </p>
                        )}
                    </div>
                )}
            </search>
        </>
    );
}
