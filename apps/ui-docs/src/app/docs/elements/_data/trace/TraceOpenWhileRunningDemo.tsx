"use client";

import { type JSX, useEffect, useState } from "react";
import { PlayIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Trace,
    TraceContent,
    TraceDescription,
    TraceIcon,
    TraceItem,
    TraceTitle,
    TraceTrigger,
} from "@/components/ui/trace";

const FILES = ["avatar.tsx", "badge.tsx", "button.tsx", "card.tsx", "tabs.tsx"];

export function TraceOpenWhileRunningDemo(): JSX.Element {
    const [run, setRun] = useState(0);
    const [count, setCount] = useState(FILES.length);
    const isRunning = count < FILES.length;

    useEffect(() => {
        if (!isRunning) return;
        const timer = setTimeout(() => {
            setCount(count + 1);
        }, 700);
        return () => {
            clearTimeout(timer);
        };
    }, [count, isRunning, run]);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Trace key={run}>
                <TraceItem
                    status={isRunning ? "running" : "done"}
                    openWhileRunning
                >
                    <TraceTrigger>
                        <TraceIcon />
                        <TraceTitle>
                            {isRunning
                                ? "Adding the components"
                                : `Added ${FILES.length} components`}
                        </TraceTitle>
                        {isRunning && (
                            <TraceDescription>
                                {count} of {FILES.length}
                            </TraceDescription>
                        )}
                    </TraceTrigger>
                    <TraceContent>
                        <ul className="flex min-h-28 flex-col gap-2 font-mono text-xs">
                            {FILES.slice(0, isRunning ? count + 1 : count).map(
                                (file) => (
                                    <li key={file}>components/ui/{file}</li>
                                ),
                            )}
                        </ul>
                    </TraceContent>
                </TraceItem>
            </Trace>
            <Button
                variant="outline"
                size="sm"
                className="ms-2 self-start"
                disabled={isRunning}
                focusableWhenDisabled
                onClick={() => {
                    setRun(run + 1);
                    setCount(0);
                }}
            >
                <PlayIcon aria-hidden="true" />
                Add them again
            </Button>
        </div>
    );
}
