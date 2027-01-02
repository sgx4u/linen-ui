"use client";

import { type JSX, useState } from "react";

import { PromptInputModule } from "@/components/ui/prompt-input";

export function PromptInputModuleDemo(): JSX.Element {
    const [sent, setSent] = useState("");

    return (
        <div className="flex w-full max-w-xl flex-col gap-1.5">
            <PromptInputModule
                placeholder="Ask anything"
                onSend={({ text }) => {
                    setSent(text);
                }}
            />
            {sent !== "" && (
                <p className="text-sm text-muted-foreground">Sent: {sent}</p>
            )}
        </div>
    );
}
