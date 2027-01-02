"use client";

import { useEffect, useState, type JSX } from "react";

import {
    PromptInput,
    PromptInputActions,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";

const REPLY =
    "A theme is one file of variables. Change the primary color there and every button, link and badge follows. Add a dark value beside it, and the dark theme follows too.".split(" ");

export function PromptInputStopDemo(): JSX.Element {
    const [count, setCount] = useState(0);
    const [isAsked, setIsAsked] = useState(false);

    const isStreaming = isAsked && count < REPLY.length;

    // Stands in for a reply that comes in word by word.
    useEffect(() => {
        if (!isStreaming) return undefined;
        const timer = setInterval(() => setCount((now) => now + 1), 120);

        return () => clearInterval(timer);
    }, [isStreaming]);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <p className="min-h-20 px-3 text-sm">
                {count === 0
                    ? "The reply shows here."
                    : REPLY.slice(0, count).join(" ")}
            </p>
            <PromptInput
                defaultValue="How do themes work?"
                status={isStreaming ? "streaming" : "ready"}
                onSend={() => {
                    setCount(0);
                    setIsAsked(true);
                }}
                onStop={() => setIsAsked(false)}
            >
                <PromptInputText placeholder="Ask something else" />
                <PromptInputActions>
                    <PromptInputSend />
                </PromptInputActions>
            </PromptInput>
        </div>
    );
}
