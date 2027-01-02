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

/** A picture and a text to start with. */
const PREVIEW = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#6366f1"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><path fill="url(#a)" d="M0 0h80v80H0z"/><circle cx="56" cy="24" r="9" fill="#fff" opacity=".9"/><path fill="#fff" opacity=".35" d="M0 62 26 38l18 16 12-10 24 20v16H0z"/></svg>';
const LOG = "added components/ui/button/button.tsx\n".repeat(60);

export function PromptInputFilesDemo(): JSX.Element {
    const [files, setFiles] = useState<readonly File[]>(() => [
        new File([PREVIEW], "theme-preview.svg", { type: "image/svg+xml" }),
        new File([LOG], "build-log.txt", { type: "text/plain" }),
    ]);
    const [problem, setProblem] = useState("");

    return (
        <div className="flex w-full max-w-md flex-col gap-1.5">
            <PromptInput
                accept="image/*,.pdf,.txt"
                files={files}
                maxFiles={4}
                maxFileSize={5_000_000}
                onFilesChange={(next) => {
                    setFiles(next);
                    setProblem("");
                }}
                onReject={(rejected) => {
                    setProblem(
                        `Not added: ${rejected.map(({ file }) => file.name).join(", ")}`,
                    );
                }}
                onSend={() => setFiles([])}
            >
                <PromptInputFiles />
                <PromptInputText placeholder="Paste or drop files here" />
                <PromptInputActions>
                    <PromptInputAttach />
                    <PromptInputSend />
                </PromptInputActions>
            </PromptInput>
            <p className="text-sm text-muted-foreground" role="status">
                {problem || "Up to 4 images, PDF or text files of 5 MB."}
            </p>
        </div>
    );
}
