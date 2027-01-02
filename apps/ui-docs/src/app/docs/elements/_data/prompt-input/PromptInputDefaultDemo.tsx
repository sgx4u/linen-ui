"use client";

import { useState, type JSX } from "react";

import {
    PromptInput,
    PromptInputActions,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";

export function PromptInputDefaultDemo(): JSX.Element {
    const [sent, setSent] = useState("");

    return (
        <div className="flex w-full max-w-md flex-col gap-1.5">
            <PromptInput
                onSend={({ text, files }) =>
                    setSent(
                        text.trim() || files.map(({ name }) => name).join(", "),
                    )
                }
            >
                <PromptInputFiles />
                <PromptInputText placeholder="Ask anything" />
                <PromptInputActions>
                    <PromptInputAttach />
                    <PromptInputSend />
                </PromptInputActions>
            </PromptInput>
            <p className="truncate text-sm text-muted-foreground" role="status">
                {sent === ""
                    ? "Enter sends, Shift + Enter starts a new line."
                    : `Sent: ${sent}`}
            </p>
        </div>
    );
}
