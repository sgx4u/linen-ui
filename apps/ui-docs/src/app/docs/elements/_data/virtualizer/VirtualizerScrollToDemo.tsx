"use client";

import { type JSX, useEffect, useRef, useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, CalendarIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
    Virtualizer,
    type VirtualizerHandleType,
} from "@/components/ui/virtualizer";

const DAY = 24 * 60 * 60 * 1000;
const FIRST = Date.UTC(2000, 0, 1);
/** Every day from 2000 to the end of 2099. */
const COUNT = (Date.UTC(2100, 0, 1) - FIRST) / DAY;

const now = new Date();
const TODAY =
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - FIRST) / DAY;

const FORMAT = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
});
const WEEKDAY = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
});

const ALIGNS = ["start", "center", "end"] as const;

export function VirtualizerScrollToDemo(): JSX.Element {
    const days = useRef<VirtualizerHandleType>(null);
    const [align, setAlign] = useState<(typeof ALIGNS)[number]>("center");

    useEffect(() => {
        days.current?.scrollToIndex(TODAY, "center");
    }, []);

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
                <ToggleGroup
                    label="Where today stops"
                    size="sm"
                    value={[align]}
                    onValueChange={([next]) => {
                        const chosen = ALIGNS.find((one) => one === next);
                        if (!chosen) return;
                        setAlign(chosen);
                        days.current?.scrollToIndex(TODAY, chosen);
                    }}
                >
                    {ALIGNS.map((one) => (
                        <ToggleGroupItem
                            key={one}
                            value={one}
                            className="px-3 capitalize max-[23rem]:px-2"
                        >
                            {one}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <Button
                    size="sm"
                    onClick={() => {
                        days.current?.scrollToIndex(TODAY, align);
                    }}
                >
                    <CalendarIcon aria-hidden="true" />
                    Today
                </Button>
            </div>
            <div className="h-72 overflow-hidden rounded-xl border p-1">
                <Virtualizer
                    ref={days}
                    count={COUNT}
                    itemSize={36}
                    aria-label="Days"
                >
                    {(index) => (
                        <div
                            className={cn(
                                "flex h-full items-center gap-2 rounded-[calc(var(--radius-xl)-5px)] px-2 text-sm tabular-nums",
                                index === TODAY && "bg-muted-light font-medium",
                            )}
                        >
                            <span className="w-8 text-muted-foreground">
                                {WEEKDAY.format(FIRST + index * DAY)}
                            </span>
                            {FORMAT.format(FIRST + index * DAY)}
                            {index === TODAY && (
                                <Badge size="sm" className="ms-auto">
                                    Today
                                </Badge>
                            )}
                        </div>
                    )}
                </Virtualizer>
            </div>
            <div className="flex items-center justify-between gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        days.current?.scrollToIndex(0);
                    }}
                >
                    <ArrowUpIcon aria-hidden="true" />
                    First day
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        days.current?.scrollToIndex(COUNT - 1);
                    }}
                >
                    <ArrowDownIcon aria-hidden="true" />
                    Last day
                </Button>
            </div>
        </div>
    );
}
