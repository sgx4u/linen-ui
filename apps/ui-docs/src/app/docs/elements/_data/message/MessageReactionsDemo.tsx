"use client";

import { type JSX, useState } from "react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageFooter,
    MessageName,
} from "@/components/ui/message";

const REACTIONS = [
    { emoji: "👍", label: "Thumbs up", others: 2 },
    { emoji: "🎉", label: "Party", others: 1 },
    { emoji: "❤️", label: "Heart", others: 0 },
];

export function MessageReactionsDemo(): JSX.Element {
    const [own, setOwn] = useState(["Party"]);

    return (
        <Message className="w-full max-w-md">
            <MessageAvatar>
                <AvatarModule
                    name="Docs Writer"
                    src={IMAGES.USER[2]}
                    size="sm"
                />
            </MessageAvatar>
            <MessageBody>
                <MessageName>Docs Writer</MessageName>
                <MessageContent variant="tinted">
                    Every element page has new examples. Have a look and tell me
                    what you think!
                </MessageContent>
                <MessageFooter className="gap-2 pt-1">
                    {REACTIONS.map(({ emoji, label, others }) => {
                        const isOwn = own.includes(label);
                        const count = others + (isOwn ? 1 : 0);

                        return (
                            <Button
                                key={label}
                                size="xs"
                                variant="outline"
                                aria-label={`${label}, ${count}`}
                                aria-pressed={isOwn}
                                className="gap-1.5 rounded-full aria-pressed:border-primary aria-pressed:bg-muted-accent"
                                onClick={() =>
                                    setOwn(
                                        isOwn
                                            ? own.filter(
                                                  (other) => other !== label,
                                              )
                                            : [...own, label],
                                    )
                                }
                            >
                                <span aria-hidden="true">{emoji}</span>
                                {count > 0 && count}
                            </Button>
                        );
                    })}
                </MessageFooter>
            </MessageBody>
        </Message>
    );
}
