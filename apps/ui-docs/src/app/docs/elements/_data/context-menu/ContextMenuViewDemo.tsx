"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
    DropdownMenuCheckboxItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";

const PICTURES = [
    { id: 52, name: "Misty green forest" },
    { id: 61, name: "Calm gray sea" },
    { id: 42, name: "Seedling in the moss" },
    { id: 120, name: "Purple hydrangea" },
    { id: 24, name: "Candles and blossom" },
    { id: 129, name: "Red berries" },
];

export function ContextMenuViewDemo(): JSX.Element {
    const [columns, setColumns] = useState("grid-cols-3");
    const [hasNames, setHasNames] = useState(true);
    const [isRound, setIsRound] = useState(false);

    return (
        <ContextMenu>
            <ContextMenuTrigger
                tabIndex={0}
                role="group"
                aria-label="Pictures"
                className="w-full max-w-lg rounded-xl border p-6 focus-visible:outline-2 focus-visible:outline-primary"
            >
                <ul className={cn("grid gap-4", columns)}>
                    {PICTURES.map(({ id, name }) => (
                        <li key={id} className="flex flex-col gap-1.5">
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                                alt={name}
                                className={cn(
                                    "aspect-square w-full object-cover",
                                    isRound ? "rounded-full" : "rounded-md",
                                )}
                            />
                            {hasNames && (
                                <span className="truncate text-center text-xs">
                                    {name}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            </ContextMenuTrigger>
            <ContextMenuContent aria-label="View" className="w-52">
                <DropdownMenuLabel>Size</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                    label="Size"
                    value={columns}
                    onValueChange={setColumns}
                >
                    <DropdownMenuRadioItem value="grid-cols-6">
                        Small
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="grid-cols-3">
                        Medium
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="grid-cols-2">
                        Large
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                    checked={hasNames}
                    onCheckedChange={setHasNames}
                >
                    Show names
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                    checked={isRound}
                    onCheckedChange={setIsRound}
                >
                    Round pictures
                </DropdownMenuCheckboxItem>
            </ContextMenuContent>
        </ContextMenu>
    );
}
