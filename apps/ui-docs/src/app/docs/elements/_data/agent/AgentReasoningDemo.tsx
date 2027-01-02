"use client";

import { useEffect, useState, type JSX } from "react";

import { Agent, AgentReasoning } from "@/components/ui/agent";
import { Button } from "@/components/ui/button";

const THOUGHTS =
    "The user wants to know how many files the last command copied. The log has one line for each file, so I should count the lines that say a file was added and leave out those that say a file was kept.".split(" ");

export function AgentReasoningDemo(): JSX.Element {
    const [count, setCount] = useState(0);
    const isRunning = count < THOUGHTS.length;

    useEffect(() => {
        if (!isRunning) return undefined;

        const timer = setTimeout(() => {
            setCount(count + 1);
        }, 90);

        return () => {
            clearTimeout(timer);
        };
    }, [count, isRunning]);

    return (
        <div className="flex min-h-40 w-full max-w-lg flex-col gap-3">
            <Agent>
                <AgentReasoning
                    running={isRunning}
                    duration={isRunning ? undefined : 3000}
                >
                    {THOUGHTS.slice(0, count).join(" ")}
                </AgentReasoning>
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
                Think again
            </Button>
        </div>
    );
}
