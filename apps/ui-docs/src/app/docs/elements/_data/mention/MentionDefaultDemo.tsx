"use client";

import { useState, type JSX } from "react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { Mention, type MentionOptionType } from "@/components/ui/mention";
import { Textarea } from "@/components/ui/textarea";
import { URLS } from "@/constants/url.constant";

const roles: readonly MentionOptionType[] = [
    { name: "Theme Designer", job: "Colors, corners and type", picture: 88 },
    { name: "Docs Writer", job: "Guides and examples", picture: 92 },
    { name: "Page Builder", job: "Layouts of the site", picture: 73 },
    { name: "Code Reviewer", job: "Reads every change", picture: 39 },
    { name: "SGX4U", job: "Looks after the library", picture: 106 },
].map(({ name, job, picture }) => ({
    value: name,
    label: name,
    description: job,
    icon: (
        <AvatarModule
            name={name}
            src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
            size="sm"
            className="shrink-0"
            aria-hidden="true"
        />
    ),
}));

export function MentionDefaultDemo(): JSX.Element {
    const [text, setText] = useState("");
    const [comments, setComments] = useState([
        {
            id: 1,
            words: "@Docs Writer the install steps read well. Can we add the pnpm command?",
        },
    ]);

    function post(): void {
        setComments([
            ...comments.slice(-2),
            { id: (comments.at(-1)?.id ?? 0) + 1, words: text.trim() },
        ]);
        setText("");
    }

    return (
        <div className="flex w-full max-w-lg flex-col gap-4">
            <ul className="flex flex-col gap-3" aria-live="polite">
                {comments.map(({ id, words }) => (
                    <li key={id} className="flex gap-1.5">
                        <AvatarModule
                            name="Page Builder"
                            aria-hidden="true"
                            className="shrink-0"
                        />
                        <div className="min-w-0 text-sm">
                            <p className="font-medium">Page Builder</p>
                            <p className="wrap-anywhere whitespace-pre-line text-muted-foreground">
                                {words}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>

            <Mention triggers={[{ character: "@", options: roles }]}>
                <Textarea
                    label="Comment on the Installation page"
                    placeholder="Type @ to mention a role"
                    rows={3}
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                />
            </Mention>
            <Button
                size="sm"
                className="self-end"
                disabled={text.trim() === ""}
                focusableWhenDisabled
                onClick={post}
            >
                Comment
            </Button>
        </div>
    );
}
