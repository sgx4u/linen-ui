"use client";

import { type ComponentProps, type JSX, type ReactNode, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon, HeartIcon } from "lucide-react";

import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Slot } from "@/components/ui/slot";

/** One look for a tile. With `asChild` it goes on the element inside. */
function Tile({
    asChild = false,
    className,
    ...props
}: ComponentProps<"div"> & { asChild?: boolean }): JSX.Element {
    const Element = asChild ? Slot : "div";

    return (
        <Element
            className={cn(
                "group flex w-full cursor-pointer items-center gap-2 rounded-xl border p-2 text-start text-sm transition-colors hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary tablet:flex-col tablet:items-stretch tablet:gap-0",
                className,
            )}
            {...props}
        />
    );
}

function TileContent({
    file,
    tag,
    title,
    children,
}: {
    file: number;
    tag: string;
    title: string;
    children: ReactNode;
}): JSX.Element {
    return (
        <>
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                alt=""
                className="size-20 shrink-0 rounded-md object-cover tablet:h-32 tablet:w-full"
            />
            <span className="min-w-0 flex-1 tablet:p-3">
                <code className="text-xs text-muted-foreground">{tag}</code>
                <span className="block font-medium">{title}</span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                    {children}
                </span>
            </span>
        </>
    );
}

export function SlotDefaultDemo(): JSX.Element {
    const [liked, setLiked] = useState(false);
    const [picked, setPicked] = useState(true);

    return (
        <div className="grid w-full max-w-3xl gap-4 tablet:grid-cols-3">
            <Tile asChild>
                <Link href="/docs/styling">
                    <TileContent file={141} tag="<a>" title="Make a theme">
                        Read the guide
                        <ArrowRightIcon
                            className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                            aria-hidden="true"
                        />
                    </TileContent>
                </Link>
            </Tile>
            <Tile asChild>
                <button
                    type="button"
                    aria-pressed={liked}
                    onClick={() => setLiked(!liked)}
                >
                    <TileContent
                        file={142}
                        tag="<button>"
                        title="Bright pink flowers"
                    >
                        <HeartIcon
                            className={cn("size-4", liked && "fill-current")}
                            aria-hidden="true"
                        />
                        {liked ? "You like it" : "Like it"}
                    </TileContent>
                </button>
            </Tile>
            <Tile asChild className="has-checked:border-primary">
                <label>
                    <TileContent file={56} tag="<label>" title="Snowy mountain">
                        <input
                            type="checkbox"
                            className="sr-only"
                            checked={picked}
                            onChange={(event) =>
                                setPicked(event.target.checked)
                            }
                        />
                        {picked && (
                            <CheckIcon className="size-4" aria-hidden="true" />
                        )}
                        {picked ? "Picked" : "Pick it"}
                    </TileContent>
                </label>
            </Tile>
        </div>
    );
}
