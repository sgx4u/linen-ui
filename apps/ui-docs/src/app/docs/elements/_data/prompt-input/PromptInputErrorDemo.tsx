"use client";

import { useEffect, useState, type JSX } from "react";

import {
    PromptInput,
    PromptInputActions,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";

const NOTES = {
    ready: "The first try fails, so you can see it.",
    submitted: "Sending…",
    error: "Not sent. Your words are still here, try again.",
    sent: "Sent.",
};

export function PromptInputErrorDemo(): JSX.Element {
    const [text, setText] = useState("Build a page for the new theme");
    const [state, setState] = useState<keyof typeof NOTES>("ready");
    const [hasFailed, setHasFailed] = useState(false);

    // Stands in for the request. Only the first one fails.
    useEffect(() => {
        if (state !== "submitted") return undefined;
        const timer = setTimeout(() => {
            setState(hasFailed ? "sent" : "error");
            setHasFailed(true);
            if (hasFailed) setText("");
        }, 1200);

        return () => clearTimeout(timer);
    }, [state, hasFailed]);

    return (
        <div className="flex w-full max-w-md flex-col gap-1.5">
            <PromptInput
                value={text}
                status={state === "sent" ? "ready" : state}
                onValueChange={setText}
                onSend={() => setState("submitted")}
            >
                <PromptInputText placeholder="Ask anything" />
                <PromptInputActions>
                    <PromptInputSend />
                </PromptInputActions>
            </PromptInput>
            <p
                className={
                    state === "error"
                        ? "text-sm text-danger-dark"
                        : "text-sm text-muted-foreground"
                }
                role="status"
            >
                {NOTES[state]}
            </p>
        </div>
    );
}
