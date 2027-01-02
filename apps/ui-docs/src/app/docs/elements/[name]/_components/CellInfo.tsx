"use client";

import { useState, type JSX, type ReactNode } from "react";
import { InfoIcon } from "lucide-react";

import { cn } from "linen-ui";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

type CellInfoPropsType = {
    /** What is explained, for a screen reader. */
    label: string;
    /** The explanation. */
    children: ReactNode;
    /** Whether it is long: it is then wider, and scrolls with a fade at the edges that hide more. */
    isLong?: boolean | undefined;
};

/**
 * Renders the button that explains a cell of the table. Following a link in the
 * explanation closes it, as the link can lead to a table of the same page.
 */
export function CellInfo({
    label,
    children,
    isLong = false,
}: CellInfoPropsType): JSX.Element {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger variant="plain" size="wrapper" aria-label={label}>
                <InfoIcon className="size-4" aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent
                side="top"
                aria-label={label}
                className={cn(
                    "p-4",
                    isLong
                        ? "max-w-[min(28rem,calc(100vw-1rem))] overflow-hidden p-0"
                        : "max-w-72",
                )}
                onClick={(event) => {
                    if (
                        event.target instanceof Element &&
                        event.target.closest("a") !== null
                    )
                        setIsOpen(false);
                }}
            >
                {isLong ? (
                    <ScrollArea
                        label={label}
                        orientation="vertical"
                        hints
                        className="max-h-[min(24rem,calc(var(--room)-2px))] scrollbar-none rounded-[calc(var(--radius-xl)-1px)] p-4 text-sm font-normal"
                    >
                        {children}
                    </ScrollArea>
                ) : (
                    <div className="text-sm font-normal">{children}</div>
                )}
            </PopoverContent>
        </Popover>
    );
}
