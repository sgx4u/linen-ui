"use client";

import { type JSX, useState } from "react";
import {
    ContrastIcon,
    DownloadIcon,
    FlipHorizontal2Icon,
    LinkIcon,
    MouseIcon,
    RotateCwIcon,
    ScanIcon,
    Undo2Icon,
} from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { toasts } from "@/components/ui/toast";

const PICTURE = `${URLS.IMAGE_URLS.NATURE}/71.webp`;

const START = { flipped: false, turned: false, gray: false, zoom: "scale-100" };

export function ContextMenuDefaultDemo(): JSX.Element {
    const [look, setLook] = useState(START);

    return (
        <ContextMenu>
            <ContextMenuTrigger
                tabIndex={0}
                role="group"
                aria-label="Picture"
                className="relative h-80 w-full max-w-xl overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
                <Image
                    src={PICTURE}
                    alt="A hexagon drawn over a gray city"
                    className={cn(
                        "size-full object-cover transition duration-500 motion-reduce:transition-none",
                        look.zoom,
                        look.flipped && "-scale-x-100",
                        look.turned && "rotate-180",
                        look.gray && "grayscale",
                    )}
                    loading="eager"
                />
                <span className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-light px-3 py-1.5 text-sm font-medium whitespace-nowrap text-dark shadow-sm">
                    <MouseIcon aria-hidden="true" className="size-4" />
                    Right-click the picture
                </span>
            </ContextMenuTrigger>
            <ContextMenuContent aria-label="Picture actions" className="w-60">
                <DropdownMenuLabel>Edit</DropdownMenuLabel>
                <DropdownMenuItem
                    hint={<KeyboardShortcut keys="shift+f" />}
                    onSelect={() =>
                        setLook({ ...look, flipped: !look.flipped })
                    }
                >
                    <FlipHorizontal2Icon className="size-4" />
                    Flip
                </DropdownMenuItem>
                <DropdownMenuItem
                    hint={<KeyboardShortcut keys="shift+r" />}
                    onSelect={() => setLook({ ...look, turned: !look.turned })}
                >
                    <RotateCwIcon className="size-4" />
                    Turn around
                </DropdownMenuItem>
                <DropdownMenuSub
                    label={
                        <>
                            <ScanIcon className="size-4" />
                            Zoom
                        </>
                    }
                >
                    <DropdownMenuRadioGroup
                        label="Zoom"
                        value={look.zoom}
                        onValueChange={(zoom) => setLook({ ...look, zoom })}
                    >
                        <DropdownMenuRadioItem value="scale-100">
                            100%
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="scale-150">
                            150%
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="scale-200">
                            200%
                        </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuSub>
                <DropdownMenuCheckboxItem
                    checked={look.gray}
                    onCheckedChange={(gray) => setLook({ ...look, gray })}
                >
                    <ContrastIcon className="size-4" />
                    Black and white
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    onSelect={() => {
                        void navigator.clipboard
                            .writeText(new URL(PICTURE, location.href).href)
                            .then(() => {
                                toasts.add({
                                    title: "Link copied",
                                    status: "success",
                                });
                            });
                    }}
                >
                    <LinkIcon className="size-4" />
                    Copy the link
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <a href={PICTURE} download="hexagon.webp">
                        <DownloadIcon className="size-4" />
                        Download
                    </a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setLook(START)}>
                    <Undo2Icon className="size-4" />
                    Undo all changes
                </DropdownMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
}
