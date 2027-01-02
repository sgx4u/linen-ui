"use client";

import { CalendarIcon, RocketIcon } from "lucide-react";
import Link from "next/link";
import { type JSX, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { Timer } from "@/components/ui/timer";
import { URLS } from "@/constants/url.constant";

const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

export function TimerDefaultDemo(): JSX.Element {
    const [endsAt] = useState(() =>
        new Date(Date.now() + THREE_DAYS).toISOString(),
    );
    // The server's date can be another one, so only the browser shows it.
    const isBrowser = useSyncExternalStore(
        () => () => undefined,
        () => true,
        () => false,
    );

    return (
        <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-xl">
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/140.webp`}
                alt="Opening white flower"
                className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0 bg-overlay" />
            <div className="relative flex flex-col items-center gap-3 px-4 py-12 text-center text-light mobile:py-16">
                <div className="flex items-center gap-1.5 text-sm font-medium">
                    <RocketIcon aria-hidden="true" className="size-4" />
                    Next release starts in
                </div>
                <Timer
                    endsAt={endsAt}
                    label="Next release starts in"
                    className="text-2xl font-semibold whitespace-nowrap tabular-nums"
                />
                <div className="flex min-h-5 items-center gap-1.5 text-sm">
                    <CalendarIcon aria-hidden="true" className="size-4" />
                    {isBrowser &&
                        new Date(endsAt).toLocaleString("en-US", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                        })}
                </div>
                <Button
                    asChild
                    variant="ghost"
                    className="bg-light! text-dark! hover:opacity-90"
                >
                    <Link href="/docs/roadmap">See the roadmap</Link>
                </Button>
            </div>
        </div>
    );
}
