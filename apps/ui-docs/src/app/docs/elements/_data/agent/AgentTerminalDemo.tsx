"use client";

import { useEffect, useState, type JSX } from "react";

import { Agent, AgentTerminal } from "@/components/ui/agent";
import { Button } from "@/components/ui/button";

const LINES = Array.from({ length: 24 }, (_, index) =>
    index === 17
        ? "\u001B[33m!\u001B[0m images/hero.png is larger than 1 MB"
        : `\u001B[32m✓\u001B[0m page ${String(index + 1)} \u001B[2m${String((index * 37) % 90)}ms\u001B[0m`,
);

export function AgentTerminalDemo(): JSX.Element {
    const [count, setCount] = useState(0);
    const isRunning = count < LINES.length;

    useEffect(() => {
        if (!isRunning) return undefined;

        const timer = setTimeout(() => {
            setCount(count + 1);
        }, 250);

        return () => {
            clearTimeout(timer);
        };
    }, [count, isRunning]);

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <Agent>
                <AgentTerminal
                    command="pnpm build"
                    running={isRunning}
                    output={LINES.slice(0, count).join("\n")}
                    height={180}
                    defaultOpen
                />
                <AgentTerminal
                    command="pnpm deploy"
                    output={"\u001B[31mError:\u001B[0m no permission"}
                    exitCode={1}
                />
            </Agent>
            <Button
                variant="outline"
                size="sm"
                className="self-start"
                focusableWhenDisabled
                disabled={isRunning}
                onClick={() => {
                    setCount(0);
                }}
            >
                Build again
            </Button>
        </div>
    );
}
