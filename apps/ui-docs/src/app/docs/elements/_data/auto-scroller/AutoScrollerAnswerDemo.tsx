"use client";

import { useEffect, useState, type JSX } from "react";

import { AutoScroller } from "@/components/ui/auto-scroller";
import { Button } from "@/components/ui/button";
import {
    Message,
    MessageBody,
    MessageContent,
    MessageName,
} from "@/components/ui/message";

const answer = `Start with the init command. It adds the theme and the settings to your app.

Then add the Dialog by its name. The files are copied into your project, together with the other components it needs, such as the Button.

Use a DialogTrigger as the button that opens it, and put your words in the DialogContent. Give it a DialogTitle, so that a screen reader can say what has opened.

Focus moves into the Dialog by itself, and goes back to the button when it closes. Escape and a press outside close it too.

To change how it looks, edit the classes in the file you just added. An update keeps the files you changed.`;

const words = answer.split(/(?<=\s)/);

export function AutoScrollerAnswerDemo(): JSX.Element {
    const [count, setCount] = useState(words.length);
    const [isWriting, setIsWriting] = useState(false);
    const isDone = count === words.length;
    const isRunning = isWriting && !isDone;

    useEffect(() => {
        if (!isRunning) return undefined;

        const timer = setInterval(() => {
            setCount((current) => current + 1);
        }, 60);

        return () => {
            clearInterval(timer);
        };
    }, [isRunning]);

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <div className="h-72 rounded-xl border p-6">
                <AutoScroller label="Conversation">
                    <div className="flex flex-col gap-4">
                        <Message align="end">
                            <MessageBody>
                                <MessageContent variant="primary">
                                    How do I add a Dialog to my app?
                                </MessageContent>
                            </MessageBody>
                        </Message>
                        {count > 0 && (
                            <Message>
                                <MessageBody>
                                    <MessageName>Agent</MessageName>
                                    <p className="text-sm whitespace-pre-line">
                                        {words.slice(0, count).join("")}
                                    </p>
                                </MessageBody>
                            </Message>
                        )}
                    </div>
                </AutoScroller>
            </div>
            <Button
                variant="outline"
                size="sm"
                className="self-center"
                onClick={() => {
                    if (isDone) setCount(0);
                    setIsWriting(isDone || !isWriting);
                }}
            >
                {isDone ? "Ask again" : isWriting ? "Stop" : "Go on"}
            </Button>
        </div>
    );
}
