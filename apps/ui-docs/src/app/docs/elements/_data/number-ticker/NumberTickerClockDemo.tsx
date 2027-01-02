"use client";

import { type JSX, useEffect, useState } from "react";

import { NumberTicker } from "@/components/ui/number-ticker";

const TWO_DIGITS = { minimumIntegerDigits: 2 };

export function NumberTickerClockDemo(): JSX.Element {
    const [parts, setParts] = useState([0, 0, 0]);

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setParts([now.getHours(), now.getMinutes(), now.getSeconds()]);
        }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, []);

    return (
        <div
            role="timer"
            aria-label="The time now"
            className="flex gap-2 text-2xl font-semibold"
        >
            {parts.map((part, index) => (
                <span
                    key={index}
                    className="rounded-xl bg-muted-accent px-3 py-2 mobile:px-4"
                >
                    <NumberTicker value={part} format={TWO_DIGITS} />
                </span>
            ))}
        </div>
    );
}
