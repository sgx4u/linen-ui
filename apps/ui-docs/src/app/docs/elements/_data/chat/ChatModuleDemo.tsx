"use client";

import { Fragment, useState, type JSX } from "react";
import { MoonIcon } from "lucide-react";
import { formatBytes } from "@sgx4u/number";

import { AttachmentModule } from "@/components/ui/attachment-module";
import { ChatModule } from "@/components/ui/chat";
import { MessageModule } from "@/components/ui/message-module";
import { PromptInputModule } from "@/components/ui/prompt-input";

/** A question with its answer. */
type TurnType = {
    readonly question: string;
    readonly files?: readonly File[];
    readonly answer: string;
};

const start: readonly TurnType[] = [
    {
        question: "How does dark mode work here?",
        answer: "The theme is CSS variables in globals.css, with light and dark values. Components read them, so all switch.",
    },
    {
        question: "And my colors?",
        answer: "Change primary, secondary or background in globals.css. Set both modes, so each one looks right.",
    },
];

export function ChatModuleDemo(): JSX.Element {
    const [turns, setTurns] = useState(start);

    return (
        <ChatModule
            title={
                <span className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                        <MoonIcon className="size-4" aria-hidden="true" />
                    </span>
                    Dark mode
                </span>
            }
            height={460}
            footer={
                <PromptInputModule
                    placeholder="Ask anything"
                    onSend={({ text, files }) => {
                        // In your app the answer comes from a model.
                        setTurns([
                            ...turns,
                            {
                                question: text,
                                files,
                                answer: "This example has no model behind it. In your app, send the question to one and show its answer here.",
                            },
                        ]);
                    }}
                />
            }
            className="max-w-xl overflow-hidden rounded-xl border bg-background shadow-sm"
        >
            {turns.map(({ question, files = [], answer }, index) => (
                <Fragment key={index}>
                    {question.trim() !== "" && (
                        <MessageModule align="end" text={question} />
                    )}
                    {files.map(({ name, size }, at) => (
                        <AttachmentModule
                            key={at}
                            title={name}
                            description={formatBytes(size)}
                            className="w-72 self-end"
                        />
                    ))}
                    <MessageModule
                        variant="ghost"
                        text={answer}
                        contentProps={{ className: "max-w-none py-0" }}
                    />
                </Fragment>
            ))}
        </ChatModule>
    );
}
