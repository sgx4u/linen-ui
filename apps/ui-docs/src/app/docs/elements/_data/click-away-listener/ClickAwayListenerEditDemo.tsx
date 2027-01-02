"use client";

import { type JSX, useState } from "react";
import { PencilIcon } from "lucide-react";

import { ClickAwayListener } from "@/components/ui/click-away-listener";
import { Input } from "@/components/ui/input";

export function ClickAwayListenerEditDemo(): JSX.Element {
    const [name, setName] = useState("My first theme");
    const [draft, setDraft] = useState<string | null>(null);

    /** Keeps the new name, unless it is empty, and shows it as text again. */
    const save = (): void => {
        if (draft?.trim()) setName(draft.trim());
        setDraft(null);
    };

    return (
        <div className="flex h-12 w-full max-w-xs items-center justify-center">
            {draft === null ? (
                <button
                    type="button"
                    className="flex max-w-full cursor-text items-center gap-1.5 rounded-md px-3 py-1.5 text-lg leading-6 font-semibold transition-colors hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-primary"
                    onClick={() => setDraft(name)}
                >
                    <span className="truncate">{name}</span>
                    <PencilIcon
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                    />
                </button>
            ) : (
                <ClickAwayListener onClickAway={save}>
                    <form
                        className="w-full"
                        onSubmit={(event) => {
                            event.preventDefault();
                            save();
                        }}
                        onKeyDown={(event) => {
                            if (event.key !== "Escape") return;

                            // Prevented, so the listener does not save the draft.
                            event.preventDefault();
                            setDraft(null);
                        }}
                    >
                        <Input
                            autoFocus
                            aria-label="Name of the theme"
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                            onFocus={(event) => event.target.select()}
                        />
                    </form>
                </ClickAwayListener>
            )}
        </div>
    );
}
