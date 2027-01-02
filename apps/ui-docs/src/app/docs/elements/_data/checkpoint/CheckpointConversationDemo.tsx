"use client";

import { type JSX, useState } from "react";
import { RocketIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkpoint } from "@/components/ui/checkpoint";
import { Message, MessageBody, MessageContent } from "@/components/ui/message";

/** Each question, its answer, and the button as it is after it. */
const turns = [
    {
        question: "Add a button that publishes the page.",
        answer: "Added it with the outline look.",
        label: "Outline button",
        button: <Button variant="outline">Publish</Button>,
    },
    {
        question: "Make it stand out, with an icon.",
        answer: "It is filled now and has a rocket.",
        label: "Filled, with an icon",
        button: (
            <Button>
                <RocketIcon aria-hidden="true" />
                Publish
            </Button>
        ),
    },
    {
        question: "Try it larger, green and round.",
        answer: "Here it is. Restore a point if you liked it better before.",
        label: "Large, green and round",
        button: (
            <Button variant="success" size="lg" className="rounded-full">
                <RocketIcon aria-hidden="true" />
                Publish
            </Button>
        ),
    },
];

export function CheckpointConversationDemo(): JSX.Element {
    const [shown, setShown] = useState(turns.length);

    return (
        <div className="w-full max-w-lg overflow-hidden rounded-xl border">
            <div className="flex h-28 items-center justify-center border-b bg-muted-accent">
                {turns[shown - 1]?.button}
            </div>
            <div className="flex flex-col gap-6 p-6">
                {turns.slice(0, shown).map((turn, index) => (
                    <div className="flex flex-col gap-3" key={turn.label}>
                        <Message align="end">
                            <MessageBody>
                                <MessageContent>{turn.question}</MessageContent>
                            </MessageBody>
                        </Message>
                        <Message>
                            <MessageBody>
                                <MessageContent
                                    variant="ghost"
                                    className="py-0"
                                >
                                    {turn.answer}
                                </MessageContent>
                            </MessageBody>
                        </Message>

                        <Checkpoint
                            label={turn.label}
                            current={index === shown - 1}
                            onRestore={() => setShown(index + 1)}
                        />
                    </div>
                ))}
                {shown < turns.length && (
                    <Button
                        variant="outline"
                        size="sm"
                        className="self-center"
                        onClick={() => setShown(turns.length)}
                    >
                        Bring the messages back
                    </Button>
                )}
            </div>
        </div>
    );
}
