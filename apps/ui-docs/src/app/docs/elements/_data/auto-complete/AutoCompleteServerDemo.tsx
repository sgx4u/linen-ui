"use client";

import { type JSX, useRef, useState } from "react";

import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteInput,
    AutoCompleteItem,
} from "@/components/ui/auto-complete";
import { Loader } from "@/components/ui/loader";

const questions = [
    "How do I add a component?",
    "How do I change the colors?",
    "How do I update a component I changed?",
    "How do I remove a component?",
    "How does an AI agent build a page?",
    "Which frameworks does it work with?",
    "Can I use it in right-to-left languages?",
];

/** Stands for your own server, which takes a moment to answer. */
const findQuestions = (text: string): Promise<readonly string[]> =>
    new Promise((resolve) => {
        const words = text.toLowerCase();
        setTimeout(() => {
            resolve(
                questions.filter((one) => one.toLowerCase().includes(words)),
            );
        }, 700);
    });

export function AutoCompleteServerDemo(): JSX.Element {
    const [text, setText] = useState("");
    const [found, setFound] = useState<readonly string[]>([]);
    const [status, setStatus] = useState<"idle" | "searching" | "none">("idle");
    /** The last text that was asked for. An older answer is left out. */
    const asked = useRef("");

    const search = async (next: string): Promise<void> => {
        setText(next);
        asked.current = next;
        // A question that was taken from the list needs no search.
        if (next.trim() === "" || found.includes(next)) {
            setStatus("idle");
            if (next.trim() === "") setFound([]);

            return;
        }

        setStatus("searching");
        const answer = await findQuestions(next.trim());
        if (asked.current !== next) return;
        setFound(answer);
        setStatus(answer.length === 0 ? "none" : "idle");
    };

    return (
        <div className="flex w-full max-w-sm flex-col gap-1.5">
            <AutoComplete
                value={text}
                onValueChange={(next) => void search(next)}
                // The server has already picked those that fit.
                filtered
            >
                <AutoCompleteInput
                    placeholder="Type “component” or “colors”"
                    aria-label="Search the help"
                    className="pe-10"
                />
                {status === "searching" && (
                    <span className="absolute inset-e-3 top-1/2 flex -translate-y-1/2">
                        <Loader className="size-4" />
                    </span>
                )}
                <AutoCompleteContent aria-label="Questions">
                    {found.map((question) => (
                        <AutoCompleteItem key={question} value={question}>
                            {question}
                        </AutoCompleteItem>
                    ))}
                </AutoCompleteContent>
            </AutoComplete>
            <p role="status" className="text-sm text-muted-foreground">
                {status === "none"
                    ? "No question has these words."
                    : "The questions come from a server as you type."}
            </p>
        </div>
    );
}
