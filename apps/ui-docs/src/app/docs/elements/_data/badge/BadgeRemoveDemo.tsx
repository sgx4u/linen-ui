"use client";

import { type JSX, useRef, useState } from "react";
import { XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const FILTERS = ["Forms", "Overlays", "Navigation", "Dark mode", "Animated"];

export function BadgeRemoveDemo(): JSX.Element {
    const list = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState(FILTERS);

    const remove = (filter: string, button: HTMLButtonElement): void => {
        // The button goes with its badge, so focus moves to the one after it.
        const buttons = [...(list.current?.querySelectorAll("button") ?? [])];
        buttons[buttons.indexOf(button) + 1]?.focus();
        setFilters(filters.filter((one) => one !== filter));
    };

    return (
        <div
            ref={list}
            className="flex flex-wrap items-center justify-center gap-2"
        >
            {filters.map((filter) => (
                <Badge
                    key={filter}
                    size="xl"
                    variant="primary-light"
                    className="pe-1.5"
                >
                    {filter}
                    <button
                        type="button"
                        aria-label={`Remove ${filter}`}
                        className="flex size-5 cursor-pointer items-center justify-center rounded-full hover:bg-muted-light"
                        onClick={(event) => remove(filter, event.currentTarget)}
                    >
                        <XIcon aria-hidden="true" />
                    </button>
                </Badge>
            ))}
            <Button
                size="sm"
                variant="ghost"
                focusableWhenDisabled
                disabled={filters.length === FILTERS.length}
                onClick={() => setFilters(FILTERS)}
            >
                Reset
            </Button>
        </div>
    );
}
