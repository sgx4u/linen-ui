"use client";

import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";
import {
    PromptInput,
    PromptInputActions,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";

export function ProgressContextDemo(): JSX.Element {
    return (
        <PromptInput className="max-w-md">
            <PromptInputFiles />
            <PromptInputText placeholder="Ask anything" />
            <PromptInputActions>
                <PromptInputAttach />
                <span className="ms-auto flex items-center gap-1.5 px-2 text-xs tabular-nums">
                    <Progress
                        shape="ring"
                        size="lg"
                        value={82_000}
                        max={200_000}
                        label="Context used"
                        // A press here would move focus to the text and close
                        // the card.
                        onClick={(event) => event.preventDefault()}
                        details={[
                            { label: "Tokens", value: "82K of 200K" },
                            { label: "Input", value: "54.2K" },
                            { label: "Output", value: "12.8K" },
                            { label: "Reasoning", value: "6.4K" },
                            { label: "Cache", value: "8.6K" },
                            { label: "Cost", value: "$0.42" },
                        ]}
                    />
                    41%
                </span>
                <PromptInputSend className="ms-0" />
            </PromptInputActions>
        </PromptInput>
    );
}
