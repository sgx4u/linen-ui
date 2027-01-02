"use client";

import { useRef, useState, type JSX } from "react";
import { PaletteIcon } from "lucide-react";
import { formatBytes } from "@sgx4u/number";
import { cn } from "linen-ui";

import { AttachmentModule } from "@/components/ui/attachment-module";
import { Badge } from "@/components/ui/badge";
import {
    Chat,
    ChatFooter,
    ChatHeader,
    ChatMessages,
    ChatTurn,
} from "@/components/ui/chat";
import { Checkpoint } from "@/components/ui/checkpoint";
import { MessageModule } from "@/components/ui/message-module";
import { PromptInputModule } from "@/components/ui/prompt-input";

/** A question, and the names that answer it, each with its color. */
type RoundType = {
    readonly question: string;
    readonly files?: readonly File[];
    readonly answer: string;
    readonly names: readonly (readonly [
        name: string,
        reason: string,
        color: string,
    ])[];
};

const ROUNDS: readonly RoundType[] = [
    {
        question: "Name a theme for our app built on linen-ui.",
        answer: "Three that sound calm enough to look at all day:",
        names: [
            ["Quiet Harbor", "Calm blues, easy on the eyes", "bg-blue-500"],
            ["Second Light", "Made for light and dark mode", "bg-amber-400"],
            ["Deep Moss", "A soft green that stays calm", "bg-emerald-800"],
        ],
    },
    {
        question: "I like the last one. Shorter ones like it?",
        answer: "One word each, and all of them come from the outdoors:",
        names: [
            ["Fern", "A fresh green for actions", "bg-green-500"],
            ["Slate", "A cool gray with quiet borders", "bg-slate-500"],
            ["Clay", "A warm tone for every accent", "bg-orange-700"],
        ],
    },
    {
        question: "Slate it is. Which colors do we set first?",
        answer: "Three variables in globals.css that change the most:",
        names: [
            ["--primary", "Buttons and main actions", "bg-slate-700"],
            ["--background", "The color behind every page", "bg-slate-100"],
            ["--border", "The lines around fields", "bg-slate-300"],
        ],
    },
];

export function ChatHistoryDemo(): JSX.Element {
    const messages = useRef<HTMLDivElement>(null);
    const [rounds, setRounds] = useState(ROUNDS.slice(0, 2));

    return (
        <Chat
            label="Name the theme"
            className="h-140 w-full max-w-xl overflow-hidden rounded-xl border bg-background shadow-sm"
        >
            <ChatHeader>
                <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-md bg-muted-accent">
                        <PaletteIcon className="size-4" aria-hidden="true" />
                    </span>
                    Name the theme
                </div>
                <Badge variant="outline">
                    {rounds.length} {rounds.length === 1 ? "round" : "rounds"}
                </Badge>
            </ChatHeader>
            <ChatMessages ref={messages}>
                {rounds.map(
                    ({ question, files = [], answer, names }, index) => (
                        <ChatTurn key={index}>
                            {/* At the start of a round, so it shows with the newest one. */}
                            {index > 0 && (
                                <Checkpoint
                                    onRestore={() => {
                                        // The button goes with its round, so
                                        // focus moves to the messages.
                                        messages.current?.focus({
                                            preventScroll: true,
                                        });
                                        setRounds(rounds.slice(0, index));
                                    }}
                                />
                            )}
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
                            <ul className="divide-y divide-border rounded-xl border text-sm">
                                {names.map(([name, reason, color]) => (
                                    <li
                                        key={name}
                                        className="flex items-center gap-2 p-3"
                                    >
                                        <span
                                            className={cn(
                                                "size-8 shrink-0 rounded-md border",
                                                color,
                                            )}
                                            aria-hidden="true"
                                        />
                                        <span>
                                            <span className="font-medium">
                                                {name}
                                            </span>
                                            <span className="block text-muted-foreground">
                                                {reason}
                                            </span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </ChatTurn>
                    ),
                )}
            </ChatMessages>
            <ChatFooter>
                <PromptInputModule
                    placeholder={
                        ROUNDS[rounds.length]?.question ?? "Ask for more"
                    }
                    onSend={({ text, files }) => {
                        const next = ROUNDS[rounds.length % ROUNDS.length];
                        setRounds([
                            ...rounds,
                            { ...(next as RoundType), question: text, files },
                        ]);
                    }}
                />
            </ChatFooter>
        </Chat>
    );
}
