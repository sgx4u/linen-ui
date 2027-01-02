"use client";

import { Trash2Icon } from "lucide-react";
import { type JSX, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

const PAGES = [
    { name: "Release notes", text: "Edited by the Docs Writer", picture: 65 },
    { name: "Color guide", text: "Edited by the Theme Designer", picture: 141 },
    { name: "Gallery", text: "Edited by the Page Builder", picture: 74 },
];

export function ToastActionDemo(): JSX.Element {
    const list = useRef<HTMLDivElement>(null);
    const [deleted, setDeleted] = useState<readonly string[]>([]);
    const pages = PAGES.filter(({ name }) => !deleted.includes(name));

    /** Deletes a page, with a message that can bring it back. */
    function deletePage(name: string): void {
        // The button goes with its page, so focus moves to another one.
        const buttons = list.current?.querySelectorAll("button");
        const at = pages.findIndex((page) => page.name === name);
        (buttons?.[at + 1] ?? buttons?.[at - 1] ?? list.current)?.focus();
        setDeleted((names) => [...names, name]);
        toasts.add({
            title: `${name} deleted`,
            description: "You can still bring it back.",
            action: {
                label: "Undo",
                onClick: () => {
                    setDeleted((names) =>
                        names.filter((other) => other !== name),
                    );
                },
            },
        });
    }

    return (
        <div
            ref={list}
            role="group"
            aria-label="Pages"
            tabIndex={-1}
            className="mx-auto flex min-h-52 w-full max-w-md flex-col justify-center"
        >
            {pages.length === 0 ? (
                <div className="grid justify-items-center gap-3 text-center">
                    <p className="text-sm text-muted-foreground">
                        Every page is deleted.
                    </p>
                    <Button
                        variant="outline"
                        onClick={() => {
                            // This button goes away too.
                            list.current?.focus();
                            setDeleted([]);
                        }}
                    >
                        Bring them back
                    </Button>
                </div>
            ) : (
                <ul className="divide-y divide-border">
                    {pages.map(({ name, text, picture }) => (
                        <li key={name} className="flex items-center gap-2 py-3">
                            <img
                                src={`${URLS.IMAGE_URLS.NATURE}/${String(picture)}.webp`}
                                alt=""
                                className="h-11 w-16 rounded-md object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium">{name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Delete ${name}`}
                                onClick={() => {
                                    deletePage(name);
                                }}
                            >
                                <Trash2Icon aria-hidden="true" />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
