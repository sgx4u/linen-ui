"use client";

import { type JSX, useEffect, useState } from "react";
import { CheckIcon, CircleDashedIcon, PlayIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import {
    ConversationMarker,
    ConversationMarkerContent,
    ConversationMarkerIcon,
} from "@/components/ui/conversation-marker";
import { Loader } from "@/components/ui/loader";

const STEPS = [
    {
        waiting: "Check the types",
        running: "Checking the types",
        done: "Types are fine",
    },
    {
        waiting: "Run the tests",
        running: "Running the tests",
        done: "All tests pass",
    },
    {
        waiting: "Build the page",
        running: "Building the page",
        done: "Page is ready",
    },
];

export function ConversationMarkerStatusDemo(): JSX.Element {
    const [step, setStep] = useState(1);
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        if (!isRunning || step === STEPS.length) return undefined;

        const timer = setTimeout(() => setStep(step + 1), 1600);

        return () => clearTimeout(timer);
    }, [isRunning, step]);

    return (
        <div className="flex w-full max-w-xs flex-col items-start gap-2">
            {STEPS.map(({ waiting, running, done }, index) => (
                <ConversationMarker
                    key={waiting}
                    variant="plain"
                    role={index === step ? "status" : undefined}
                    className={cn(index > step && "text-muted-foreground")}
                >
                    <ConversationMarkerIcon>
                        {index < step && (
                            <CheckIcon className="text-success-dark" />
                        )}
                        {index === step && <Loader className="size-4" />}
                        {index > step && <CircleDashedIcon />}
                    </ConversationMarkerIcon>
                    <ConversationMarkerContent
                        className={cn(
                            index === step &&
                                "animate-pulse motion-reduce:animate-none",
                        )}
                    >
                        {index < step && done}
                        {index === step && running}
                        {index > step && waiting}
                    </ConversationMarkerContent>
                </ConversationMarker>
            ))}
            <Button
                size="sm"
                variant="outline"
                focusableWhenDisabled
                disabled={isRunning && step < STEPS.length}
                className="mt-1"
                onClick={() => {
                    setStep(0);
                    setIsRunning(true);
                }}
            >
                <PlayIcon />
                Run the checks
            </Button>
        </div>
    );
}
