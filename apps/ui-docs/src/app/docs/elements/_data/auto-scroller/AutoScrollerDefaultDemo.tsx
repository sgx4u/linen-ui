"use client";

import { useEffect, useState, type JSX } from "react";
import {
    CircleCheckIcon,
    FileCodeIcon,
    ImageIcon,
    PackageIcon,
    PauseIcon,
    PlayIcon,
    RocketIcon,
    RotateCcwIcon,
    SearchIcon,
    TriangleAlertIcon,
    ZapIcon,
} from "lucide-react";

import { AutoScroller } from "@/components/ui/auto-scroller";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const icons = {
    start: <PackageIcon className="text-tone-2-dark" aria-hidden="true" />,
    check: <SearchIcon className="text-tone-1-dark" aria-hidden="true" />,
    page: <FileCodeIcon className="text-secondary-dark" aria-hidden="true" />,
    picture: <ImageIcon className="text-tone-10-dark" aria-hidden="true" />,
    cached: <ZapIcon className="text-tone-7-dark" aria-hidden="true" />,
    done: <CircleCheckIcon className="text-success-dark" aria-hidden="true" />,
    warn: <TriangleAlertIcon className="text-warn-dark" aria-label="Warning" />,
    ready: <RocketIcon className="text-success-dark" aria-hidden="true" />,
};

const lines: readonly {
    readonly kind: keyof typeof icons;
    readonly text: string;
}[] = [
    { kind: "start", text: "Installing the packages" },
    { kind: "done", text: "Installed the packages" },
    { kind: "check", text: "Checking the types" },
    { kind: "done", text: "Checked the types" },
    { kind: "page", text: "Built /docs/installation" },
    { kind: "page", text: "Built /docs/commands" },
    { kind: "cached", text: "Kept /docs/styling, nothing changed" },
    { kind: "page", text: "Built /docs/elements/accordion" },
    { kind: "picture", text: "Resized accordion.webp" },
    { kind: "page", text: "Built /docs/elements/button" },
    { kind: "warn", text: "A picture in card has no alt text" },
    { kind: "page", text: "Built /docs/elements/calendar" },
    { kind: "cached", text: "Kept /docs/elements/chart" },
    { kind: "picture", text: "Resized gallery.webp" },
    { kind: "page", text: "Built /docs/elements/gallery" },
    { kind: "page", text: "Built /docs/elements/dialog" },
    { kind: "cached", text: "Kept /docs/elements/drawer" },
    { kind: "warn", text: "The page of input has a long title" },
    { kind: "page", text: "Built /docs/elements/select" },
    { kind: "picture", text: "Resized sidebar.webp" },
    { kind: "page", text: "Built /docs/elements/sidebar" },
    { kind: "cached", text: "Kept /docs/elements/table" },
    { kind: "page", text: "Built /docs/elements/toast" },
    { kind: "done", text: "Built every page" },
    { kind: "check", text: "Writing the search index" },
    { kind: "done", text: "Wrote the search index" },
    { kind: "ready", text: "The docs are ready" },
];

/** How many lines are there at the start, enough to scroll. */
const START = 10;

export function AutoScrollerDefaultDemo(): JSX.Element {
    const [count, setCount] = useState(START);
    const [isPaused, setIsPaused] = useState(false);
    /** The lines that were there when the reader left the end. */
    const [seen, setSeen] = useState<number | null>(null);

    const isDone = count === lines.length;
    const isRunning = !isDone && !isPaused;
    const unread = seen === null ? 0 : count - seen;

    useEffect(() => {
        if (!isRunning) return undefined;

        const timer = setInterval(() => {
            setCount((current) => current + 1);
        }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, [isRunning]);

    return (
        <div className="w-full max-w-md rounded-xl border">
            <div className="flex h-12 items-center gap-2 border-b ps-6 pe-3">
                <p className="text-sm font-medium" role="status">
                    {isDone
                        ? "Build finished"
                        : isPaused
                          ? "Build paused"
                          : "Building the docs"}
                </p>
                {unread > 0 && (
                    <Badge variant="secondary-light">{unread} new</Badge>
                )}
                <Button
                    variant="ghost"
                    size="sm"
                    className="ms-auto"
                    onClick={() => {
                        if (isDone) setCount(START);
                        else setIsPaused(!isPaused);
                    }}
                >
                    {isDone ? (
                        <RotateCcwIcon aria-hidden="true" />
                    ) : isPaused ? (
                        <PlayIcon aria-hidden="true" />
                    ) : (
                        <PauseIcon aria-hidden="true" />
                    )}
                    {isDone ? "Build again" : isPaused ? "Go on" : "Pause"}
                </Button>
            </div>
            <div className="h-64 p-6">
                <AutoScroller
                    label="Build log"
                    onEndChange={(isAtEnd) => setSeen(isAtEnd ? null : count)}
                >
                    <ol className="space-y-2 font-mono text-xs">
                        {lines.slice(0, count).map(({ kind, text }) => (
                            <li
                                key={text}
                                className="flex items-center gap-1.5 [&_svg]:size-4 [&_svg]:shrink-0"
                            >
                                {icons[kind]}
                                {text}
                            </li>
                        ))}
                    </ol>
                </AutoScroller>
            </div>
        </div>
    );
}
