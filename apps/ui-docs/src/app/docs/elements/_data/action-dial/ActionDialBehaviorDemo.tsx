"use client";

import { type JSX, useState } from "react";
import { AArrowDownIcon, AArrowUpIcon, BookOpenIcon } from "lucide-react";
import { cn } from "linen-ui";

import {
    ActionDial,
    ActionDialContent,
    ActionDialItem,
    ActionDialTrigger,
} from "@/components/ui/action-dial";

const sizes = ["text-sm", "text-base", "text-lg"] as const;

export function ActionDialBehaviorDemo(): JSX.Element {
    const [size, setSize] = useState(1);

    return (
        <div className="relative h-80 w-full max-w-lg transform-gpu overflow-hidden rounded-xl border">
            <article className="p-6 pe-24">
                <h3 className="text-lg leading-6 font-semibold">
                    Reading tools
                </h3>
                <p className={cn("leading-relaxed", sizes[size])}>
                    Press the button to open the tools. They stay open while you
                    try the sizes: Escape, a press outside and choosing a tool
                    do not close them. Press the button again to close them.
                </p>
            </article>

            <ActionDial
                offset={40}
                openOnHover={false}
                closeOnEscape={false}
                closeOnClickOutside={false}
            >
                <ActionDialTrigger
                    variant="secondary"
                    aria-label="Reading tools"
                >
                    <BookOpenIcon className="size-5" aria-hidden="true" />
                </ActionDialTrigger>
                <ActionDialContent aria-label="Reading tools">
                    <ActionDialItem
                        label="Smaller text"
                        closeOnSelect={false}
                        focusableWhenDisabled
                        disabled={size === 0}
                        onClick={() => setSize(size - 1)}
                    >
                        <AArrowDownIcon className="size-4" aria-hidden="true" />
                    </ActionDialItem>
                    <ActionDialItem
                        label="Larger text"
                        closeOnSelect={false}
                        focusableWhenDisabled
                        disabled={size === sizes.length - 1}
                        onClick={() => setSize(size + 1)}
                    >
                        <AArrowUpIcon className="size-4" aria-hidden="true" />
                    </ActionDialItem>
                </ActionDialContent>
            </ActionDial>
        </div>
    );
}
