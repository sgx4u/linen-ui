"use client";

import { useState, type JSX } from "react";
import { FileTextIcon } from "lucide-react";

import { Mention, type MentionTriggerType } from "@/components/ui/mention";
import {
    PromptInput,
    PromptInputActions,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";

const files: MentionTriggerType = {
    character: "#",
    options: [
        "docs/installation.md",
        "docs/styling.md",
        "docs/components.md",
        "src/theme.css",
        "src/app/layout.tsx",
    ].map((path) => ({
        value: path,
        label: path,
        icon: <FileTextIcon className="size-4" aria-hidden="true" />,
    })),
    insert: ({ label }) => `#${label} `,
};

export function MentionFilesDemo(): JSX.Element {
    const [sent, setSent] = useState("");

    return (
        <div className="flex w-full max-w-md flex-col gap-1.5">
            <PromptInput onSend={({ text }) => setSent(text.trim())}>
                <Mention triggers={[files]}>
                    <PromptInputText placeholder="Ask about a file with #" />
                </Mention>
                <PromptInputActions>
                    <PromptInputSend />
                </PromptInputActions>
            </PromptInput>
            <p className="text-sm text-muted-foreground" aria-live="polite">
                {sent === "" ? "Enter sends the message." : `Sent: ${sent}`}
            </p>
        </div>
    );
}
