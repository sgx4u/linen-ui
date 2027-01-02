"use client";

import { type JSX, useEffect, useRef, useState } from "react";
import {
    ArrowDownIcon,
    ArrowUpIcon,
    HeartIcon,
    ShuffleIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import {
    Virtualizer,
    type VirtualizerHandleType,
} from "@/components/ui/virtualizer";
import { URLS } from "@/constants/url.constant";

const COUNT = 10000;

/** The number and the name of each picture. */
const PICTURES = [
    [15, "Dark leaf with drops"],
    [68, "Street at sunset"],
    [62, "Earth and moon"],
    [95, "Office towers"],
    [73, "Diamond over a river"],
    [146, "Sun behind a tree"],
    [34, "Pink garden roses"],
    [149, "Young conifer"],
    [27, "Green bud"],
    [117, "Beach at sunrise"],
    [79, "Drawn planets"],
    [67, "Bridge by day and night"],
    [91, "Fountain pen"],
    [116, "Hourglass"],
    [107, "Tower in a pink sky"],
    [124, "Small white flowers"],
    [82, "Castle at sunset"],
    [108, "Red candle"],
    [20, "Pink hellebore"],
    [86, "Glowing brain"],
    [139, "White flowers in the sun"],
    [25, "Red canna lily"],
    [98, "Set table"],
    [128, "Colorful plants"],
    [84, "Bright soap colors"],
] as const;

/** Gives the picture of a row. The same ones come back every 25 rows. */
function pictureAt(index: number): {
    readonly name: string;
    readonly src: string;
} {
    const [number, name] = PICTURES[index % PICTURES.length] ?? PICTURES[0];
    return { name, src: `${URLS.IMAGE_URLS.NATURE}/${number}.webp` };
}

function format(value: number): string {
    return value.toLocaleString("en-US");
}

export function VirtualizerDefaultDemo(): JSX.Element {
    const box = useRef<HTMLDivElement>(null);
    const list = useRef<VirtualizerHandleType>(null);
    const [chosen, setChosen] = useState(0);
    const [saved, setSaved] = useState<readonly number[]>([2]);
    const [drawn, setDrawn] = useState(0);
    const picture = pictureAt(chosen);
    const isSaved = saved.includes(chosen);

    // Counts the rows that are really in the page.
    useEffect(() => {
        const node = box.current;
        if (!node) return;
        const count = (): void => {
            setDrawn(
                node.querySelectorAll("[data-slot=virtualizer-item]").length,
            );
        };
        const changes = new MutationObserver(count);
        changes.observe(node, { childList: true, subtree: true });
        const first = requestAnimationFrame(count);
        return () => {
            changes.disconnect();
            cancelAnimationFrame(first);
        };
    }, []);

    const goTo = (index: number): void => {
        setChosen(index);
        list.current?.scrollToIndex(index, "center");
    };

    return (
        <div className="grid w-full max-w-3xl gap-4 tablet:grid-cols-2">
            <div className="relative h-52 overflow-hidden rounded-xl tablet:h-96">
                <img
                    src={picture.src}
                    alt={picture.name}
                    className="size-full object-cover"
                />
                <Button
                    size="icon-sm"
                    className="absolute end-3 top-3 rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                    aria-label={`Save ${picture.name}`}
                    aria-pressed={isSaved}
                    onClick={() => {
                        setSaved(
                            isSaved
                                ? saved.filter((index) => index !== chosen)
                                : [...saved, chosen],
                        );
                    }}
                >
                    <HeartIcon
                        className={cn(
                            isSaved && "fill-current text-danger-dark",
                        )}
                        aria-hidden="true"
                    />
                </Button>
                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                    <p className="min-w-0 rounded-md bg-light px-3 py-1.5 text-sm text-dark">
                        <span className="block truncate font-medium">
                            {picture.name}
                        </span>
                        <span className="block text-xs whitespace-nowrap tabular-nums">
                            {format(chosen + 1)} of {format(COUNT)}
                        </span>
                    </p>
                    <div className="flex shrink-0 gap-1 rounded-full bg-light p-1 text-dark">
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-full text-dark hover:bg-dark hover:text-light"
                            aria-label="Previous picture"
                            onClick={() => {
                                goTo((chosen + COUNT - 1) % COUNT);
                            }}
                        >
                            <ArrowUpIcon aria-hidden="true" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-full text-dark hover:bg-dark hover:text-light"
                            aria-label="Next picture"
                            onClick={() => {
                                goTo((chosen + 1) % COUNT);
                            }}
                        >
                            <ArrowDownIcon aria-hidden="true" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-full text-dark hover:bg-dark hover:text-light"
                            aria-label="Any picture"
                            onClick={() => {
                                goTo(Math.floor(Math.random() * COUNT));
                            }}
                        >
                            <ShuffleIcon aria-hidden="true" />
                        </Button>
                    </div>
                </div>
            </div>
            <div
                ref={box}
                className="flex h-80 flex-col overflow-hidden rounded-xl border tablet:h-96"
            >
                <div className="flex items-center justify-between gap-2 border-b p-3 text-sm">
                    <span className="font-medium whitespace-nowrap">
                        {format(COUNT)} pictures
                    </span>
                    <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                        {drawn} rows drawn
                    </span>
                </div>
                <div className="min-h-0 flex-1 px-1">
                    <Virtualizer
                        ref={list}
                        count={COUNT}
                        itemSize={60}
                        aria-label="Pictures to choose"
                    >
                        {(index) => {
                            const { name, src } = pictureAt(index);
                            return (
                                <div className="h-full py-0.5">
                                    <button
                                        type="button"
                                        aria-pressed={index === chosen}
                                        className={cn(
                                            "flex size-full cursor-pointer items-center gap-2 rounded-[calc(var(--radius-xl)-5px)] px-2 text-start text-sm -outline-offset-2 transition-colors hover:bg-muted-accent",
                                            index === chosen &&
                                                "bg-muted-light hover:bg-muted-light",
                                        )}
                                        onClick={() => {
                                            setChosen(index);
                                        }}
                                    >
                                        <img
                                            src={src}
                                            alt=""
                                            className="h-10 w-16 shrink-0 rounded-[calc(var(--radius-md)/2)] object-cover"
                                        />
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate font-medium">
                                                {name}
                                            </span>
                                            <span className="block text-xs text-muted-foreground tabular-nums">
                                                No. {format(index + 1)}
                                            </span>
                                        </span>
                                        {saved.includes(index) && (
                                            <HeartIcon
                                                className="size-4 shrink-0 fill-current text-danger-dark"
                                                role="img"
                                                aria-label="Saved"
                                            />
                                        )}
                                    </button>
                                </div>
                            );
                        }}
                    </Virtualizer>
                </div>
            </div>
        </div>
    );
}
