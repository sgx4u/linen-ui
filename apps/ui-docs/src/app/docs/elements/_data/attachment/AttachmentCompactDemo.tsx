"use client";

import { type JSX, useRef, useState } from "react";
import { XIcon } from "lucide-react";

import {
    Attachment,
    AttachmentActions,
    AttachmentContent,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

const start = ["review-notes.md", "before-and-after.mp4", "button.tsx"];

export function AttachmentCompactDemo(): JSX.Element {
    const card = useRef<HTMLDivElement>(null);
    const [names, setNames] = useState<readonly string[]>(start);

    const remove = (name: string, button: HTMLButtonElement): void => {
        // The button goes with its file, so focus moves to the one after it.
        const buttons = [...(card.current?.querySelectorAll("button") ?? [])];
        buttons[buttons.indexOf(button) + 1]?.focus();
        setNames(names.filter((one) => one !== name));
    };

    return (
        <Card ref={card} variant="outline" className="w-full max-w-lg">
            <Textarea
                aria-label="Comment"
                defaultValue="The new focus outline works. My notes and a recording are attached."
            />
            {names.length > 0 && (
                <ul
                    aria-label="Attached files"
                    className="flex flex-wrap gap-2"
                >
                    {names.map((name) => (
                        <li key={name}>
                            <Attachment layout="compact">
                                <AttachmentMedia />
                                <AttachmentContent>
                                    <AttachmentTitle>{name}</AttachmentTitle>
                                </AttachmentContent>
                                <AttachmentActions>
                                    <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        className="size-5 hover:bg-danger-accent hover:text-danger-dark"
                                        aria-label={`Remove ${name}`}
                                        onClick={(event) =>
                                            remove(name, event.currentTarget)
                                        }
                                    >
                                        <XIcon
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                    </Button>
                                </AttachmentActions>
                            </Attachment>
                        </li>
                    ))}
                </ul>
            )}
            <div className="flex justify-between">
                <Button
                    variant="ghost"
                    size="sm"
                    focusableWhenDisabled
                    disabled={names.length === start.length}
                    onClick={() => setNames(start)}
                >
                    Attach again
                </Button>
                <Button size="sm">Comment</Button>
            </div>
        </Card>
    );
}
