"use client";

import { type JSX, useEffect, useState } from "react";
import {
    PencilIcon,
    RefreshCwIcon,
    ThumbsDownIcon,
    ThumbsUpIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import {
    Message,
    MessageAction,
    MessageBody,
    MessageContent,
    MessageCopy,
    MessageFooter,
} from "@/components/ui/message";
import { Textarea } from "@/components/ui/textarea";

const ANSWERS = [
    "Run npx linen-ui add with the name of the component. The code is copied to your app, so you can change it.",
    "Open the page of the component in the docs. The add command is under Installation, ready to copy.",
];

export function MessageActionsDemo(): JSX.Element {
    const [question, setQuestion] = useState("How do I add a Button?");
    const [draft, setDraft] = useState<string>();
    const [answer, setAnswer] = useState(0);
    const [isAnswering, setIsAnswering] = useState(false);
    const [rating, setRating] = useState<"good" | "bad">();

    const text = ANSWERS[answer] ?? "";

    // Stands in for the request that writes another answer.
    useEffect(() => {
        if (!isAnswering) return undefined;
        const timer = setTimeout(() => {
            setAnswer((current) => (current + 1) % ANSWERS.length);
            setIsAnswering(false);
        }, 1200);

        return () => clearTimeout(timer);
    }, [isAnswering]);

    const askAgain = (): void => {
        setRating(undefined);
        setIsAnswering(true);
    };
    /** Rates the answer, or takes the same rating back. */
    const rate = (next: "good" | "bad"): void => {
        setRating(rating === next ? undefined : next);
    };

    return (
        <div className="flex w-full max-w-lg flex-col gap-4">
            {draft === undefined ? (
                <Message align="end">
                    <MessageBody>
                        <MessageContent>{question}</MessageContent>
                        <MessageFooter>
                            <MessageCopy text={question} />
                            <MessageAction
                                label="Edit"
                                onClick={() => setDraft(question)}
                            >
                                <PencilIcon aria-hidden="true" />
                            </MessageAction>
                        </MessageFooter>
                    </MessageBody>
                </Message>
            ) : (
                <form
                    className="flex flex-col gap-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        setQuestion(draft.trim());
                        setDraft(undefined);
                        askAgain();
                    }}
                >
                    <Textarea
                        autoFocus
                        aria-label="Edit the question"
                        rows={2}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Escape") setDraft(undefined);
                        }}
                    />
                    <div className="flex justify-end gap-2">
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDraft(undefined)}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            type="submit"
                            disabled={draft.trim() === ""}
                        >
                            Ask again
                        </Button>
                    </div>
                </form>
            )}
            <Message>
                <MessageBody className="min-h-22">
                    {isAnswering ? (
                        <MessageContent variant="ghost">
                            <Loader
                                variant="dots"
                                label="Writing an answer"
                                className="size-5"
                            />
                        </MessageContent>
                    ) : (
                        <>
                            <MessageContent variant="ghost">
                                {text}
                            </MessageContent>
                            <MessageFooter>
                                <MessageCopy text={text} />
                                <MessageAction
                                    label="Good answer"
                                    pressed={rating === "good"}
                                    onClick={() => rate("good")}
                                >
                                    <ThumbsUpIcon aria-hidden="true" />
                                </MessageAction>
                                <MessageAction
                                    label="Bad answer"
                                    pressed={rating === "bad"}
                                    onClick={() => rate("bad")}
                                >
                                    <ThumbsDownIcon aria-hidden="true" />
                                </MessageAction>
                                <MessageAction
                                    label="Try again"
                                    onClick={askAgain}
                                >
                                    <RefreshCwIcon aria-hidden="true" />
                                </MessageAction>
                            </MessageFooter>
                        </>
                    )}
                </MessageBody>
            </Message>
        </div>
    );
}
