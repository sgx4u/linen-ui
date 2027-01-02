"use client";

import { type JSX, useState } from "react";

import { RelativeTime } from "@/components/ui/relative-time";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const STYLES = ["long", "short", "narrow"] as const;
const AWAY = [-45 * MINUTE, -3 * DAY, 40 * DAY];

export function RelativeTimeStylesDemo(): JSX.Element {
    const [now] = useState(() => Date.now());

    return (
        <dl className="grid w-full max-w-lg grid-cols-1 gap-4 text-center text-sm mobile:grid-cols-3">
            {STYLES.map((style) => (
                <div key={style} className="space-y-2">
                    <dt className="text-xs font-medium text-muted-foreground">
                        {style}
                    </dt>
                    {AWAY.map((away) => (
                        <dd key={away}>
                            <RelativeTime date={now + away} textStyle={style} />
                        </dd>
                    ))}
                </div>
            ))}
        </dl>
    );
}
