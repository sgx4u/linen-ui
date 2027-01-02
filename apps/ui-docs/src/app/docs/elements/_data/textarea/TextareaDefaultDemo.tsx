"use client";

import { type JSX, useRef, useState } from "react";
import { SendHorizontalIcon } from "lucide-react";
import { cn } from "linen-ui";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const limit = 160;

const starters = ["Looks good. ", "Could we ", "One idea: "];

export function TextareaDefaultDemo(): JSX.Element {
    const field = useRef<HTMLTextAreaElement>(null);
    const [text, setText] = useState("");
    const [comments, setComments] = useState([
        {
            id: 1,
            role: "Theme Designer",
            picture: IMAGES.USER[0],
            words: "The new corners look much softer. Should the picture get them too?",
        },
    ]);

    const left = limit - text.length;
    const isReady = text.trim() !== "" && left >= 0;

    function post(): void {
        if (!isReady) return;

        // Only the last few stay, so the list keeps its size.
        setComments([
            ...comments.slice(-2),
            {
                id: (comments.at(-1)?.id ?? 0) + 1,
                role: "Docs Writer",
                picture: IMAGES.USER[1],
                words: text.trim(),
            },
        ]);
        setText("");
        field.current?.focus();
    }

    return (
        <div className="flex w-full max-w-xl flex-col gap-6">
            <ul className="flex flex-col gap-4" aria-live="polite">
                {comments.map(({ id, role, picture, words }) => (
                    <li key={id} className="flex gap-2">
                        <AvatarModule
                            name={role}
                            src={picture}
                            aria-hidden="true"
                            className="shrink-0"
                        />
                        <div className="min-w-0 text-sm">
                            <p className="font-medium">{role}</p>
                            <p className="wrap-anywhere whitespace-pre-line text-muted-foreground">
                                {words}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>

            <div className="rounded-xl border p-2 has-[textarea:focus-visible]:border-primary">
                <Textarea
                    ref={field}
                    name="comment"
                    aria-label="Your comment"
                    aria-describedby="comment-left"
                    placeholder="Write a comment..."
                    variant="ghost"
                    value={text}
                    className="max-h-48 focus-visible:border-transparent focus-visible:ring-0 focus-visible:inset-ring-0"
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={(event) => {
                        if (
                            event.key === "Enter" &&
                            (event.ctrlKey || event.metaKey)
                        ) {
                            event.preventDefault();
                            post();
                        }
                    }}
                />

                <div className="flex flex-wrap items-center gap-2 pt-2">
                    {starters.map((starter) => (
                        <Button
                            key={starter}
                            size="xs"
                            variant="outline"
                            className="rounded-full"
                            onClick={() => {
                                setText(text + starter);
                                field.current?.focus();
                            }}
                        >
                            {starter.trim().replace(/[.:]$/, "")}
                        </Button>
                    ))}
                    <div className="ms-auto flex items-center gap-2">
                        <span
                            id="comment-left"
                            className={cn(
                                "text-xs text-muted-foreground tabular-nums",
                                left < 0 && "text-danger-dark",
                            )}
                        >
                            {left} left
                        </span>
                        <Button size="sm" disabled={!isReady} onClick={post}>
                            Post
                            <SendHorizontalIcon aria-hidden="true" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
