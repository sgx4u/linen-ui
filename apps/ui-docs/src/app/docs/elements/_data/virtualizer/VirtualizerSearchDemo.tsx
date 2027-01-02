"use client";

import { type JSX, useRef, useState } from "react";
import { SearchIcon } from "lucide-react";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import {
    Virtualizer,
    type VirtualizerHandleType,
} from "@/components/ui/virtualizer";

const USES = [
    ...["bg", "border", "divide", "outline", "ring"],
    ...["fill", "stroke", "from", "via", "to"],
];
const COLORS = [
    "primary",
    "secondary",
    "success",
    "warn",
    "danger",
    "muted",
    ...Array.from({ length: 10 }, (_, index) => `tone-${index + 1}`),
];
const SHADES = ["", "-dark", "-light", "-accent"];

const CLASSES = USES.flatMap((use) =>
    COLORS.flatMap((color) =>
        SHADES.map((shade) => ({
            name: `${use}-${color}${shade}`,
            look: `var(--${color}${shade})`,
        })),
    ),
);

export function VirtualizerSearchDemo(): JSX.Element {
    const list = useRef<VirtualizerHandleType>(null);
    const [search, setSearch] = useState("");
    const words = search.toLowerCase().split(/\s+/);
    const found = CLASSES.filter(({ name }) =>
        words.every((word) => name.includes(word)),
    );

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <InputGroup>
                <InputGroupAddon>
                    <SearchIcon aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                    type="search"
                    aria-label="Search the color classes"
                    placeholder="Try “bg success”"
                    value={search}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        list.current?.scrollToIndex(0);
                    }}
                />
            </InputGroup>
            <div className="relative h-72 overflow-hidden rounded-xl border p-1">
                <Virtualizer
                    ref={list}
                    count={found.length}
                    itemSize={36}
                    aria-label="Color classes"
                >
                    {(index) => (
                        <div className="flex h-full items-center gap-2 rounded-[calc(var(--radius-xl)-5px)] px-2 text-sm hover:bg-muted-accent">
                            <span
                                className="size-5 shrink-0 rounded-[calc(var(--radius-md)/2)] outline -outline-offset-1 outline-border"
                                style={{ backgroundColor: found[index]?.look }}
                                aria-hidden="true"
                            />
                            <code>{found[index]?.name}</code>
                        </div>
                    )}
                </Virtualizer>
                {found.length === 0 && (
                    <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                        No class has these words.
                    </p>
                )}
            </div>
            <p
                role="status"
                className="px-2 text-xs text-muted-foreground tabular-nums"
            >
                {found.length === CLASSES.length
                    ? `${CLASSES.length} classes`
                    : `${found.length} of ${CLASSES.length} classes`}
            </p>
        </div>
    );
}
