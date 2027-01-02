"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import {
    DropdownMenuCheckboxItem,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";
import {
    Menubar,
    MenubarContent,
    MenubarMenu,
    MenubarTrigger,
} from "@/components/ui/menubar";

const FILTERS = [
    { value: "none", label: "Original", className: "" },
    { value: "gray", label: "Black and white", className: "grayscale" },
    { value: "sepia", label: "Sepia", className: "sepia" },
    { value: "vivid", label: "Vivid", className: "saturate-200" },
];

const ZOOMS = ["100%", "125%", "150%", "200%"];

export function MenubarChoicesDemo(): JSX.Element {
    const [isMirrored, setIsMirrored] = useState(false);
    const [isUpsideDown, setIsUpsideDown] = useState(false);
    const [hasGrid, setHasGrid] = useState(true);
    const [filter, setFilter] = useState("none");
    const [zoom, setZoom] = useState("100%");

    const reset = (): void => {
        setIsMirrored(false);
        setIsUpsideDown(false);
        setHasGrid(false);
        setFilter("none");
        setZoom("100%");
    };

    return (
        <div className="w-full max-w-lg overflow-hidden rounded-xl border">
            <Menubar
                label="Picture"
                className="w-full rounded-none border-0 border-b"
            >
                <MenubarMenu>
                    <MenubarTrigger className="rounded-md">
                        Picture
                    </MenubarTrigger>
                    <MenubarContent className="w-56">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Flip</DropdownMenuLabel>
                            <DropdownMenuCheckboxItem
                                checked={isMirrored}
                                onCheckedChange={setIsMirrored}
                            >
                                Left to right
                            </DropdownMenuCheckboxItem>
                            <DropdownMenuCheckboxItem
                                checked={isUpsideDown}
                                onCheckedChange={setIsUpsideDown}
                            >
                                Upside down
                            </DropdownMenuCheckboxItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={reset}>
                            Reset the picture
                        </DropdownMenuItem>
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger className="rounded-md">
                        Filter
                    </MenubarTrigger>
                    <MenubarContent className="w-56">
                        <DropdownMenuRadioGroup
                            label="Filter"
                            value={filter}
                            onValueChange={setFilter}
                        >
                            {FILTERS.map(({ value, label }) => (
                                <DropdownMenuRadioItem
                                    key={value}
                                    value={value}
                                >
                                    {label}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger className="rounded-md">View</MenubarTrigger>
                    <MenubarContent className="w-56">
                        <DropdownMenuCheckboxItem
                            checked={hasGrid}
                            onCheckedChange={setHasGrid}
                        >
                            Grid lines
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuRadioGroup
                            value={zoom}
                            onValueChange={setZoom}
                        >
                            <DropdownMenuLabel>Zoom</DropdownMenuLabel>
                            {ZOOMS.map((value) => (
                                <DropdownMenuRadioItem
                                    key={value}
                                    value={value}
                                >
                                    {value}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </MenubarContent>
                </MenubarMenu>
            </Menubar>

            <div className="relative aspect-video overflow-hidden">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/79.webp`}
                    alt="A drawing of planets around a blue star"
                    className={cn(
                        "size-full object-cover transition duration-300 motion-reduce:transition-none",
                        FILTERS.find(({ value }) => value === filter)
                            ?.className,
                    )}
                    style={{
                        scale: `${isMirrored ? "-" : ""}${zoom} ${isUpsideDown ? "-" : ""}${zoom}`,
                    }}
                />
                {hasGrid && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
                    >
                        {Array.from({ length: 9 }, (_, cell) => (
                            <span
                                key={cell}
                                className="border-light not-nth-[3n]:border-e nth-[-n+6]:border-b"
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
