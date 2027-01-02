"use client";

import { type JSX, type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { Textarea } from "@/components/ui/textarea";

export function KeyboardShortcutTypingDemo(): JSX.Element {
    const [text, setText] = useState("");
    const [notes, setNotes] = useState([
        "The install command works on Windows too.",
    ]);

    function addNote(event: SubmitEvent<HTMLFormElement>): void {
        event.preventDefault();
        if (text.trim() === "") return;

        setNotes((previous) => [...previous, text.trim()].slice(-3));
        setText("");
    }

    return (
        <div className="w-full max-w-lg space-y-3">
            <ul aria-label="Notes" className="space-y-2" aria-live="polite">
                {notes.map((note, index) => (
                    <li
                        // Two notes can say the same.
                        key={index}
                        className="rounded-xl bg-muted-accent p-3 text-sm wrap-anywhere whitespace-pre-line"
                    >
                        {note}
                    </li>
                ))}
            </ul>
            <form onSubmit={addNote} className="space-y-3">
                <Textarea
                    label="Your note"
                    placeholder="Enter starts a new line here"
                    rows={3}
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                />
                <div className="flex justify-end">
                    <Button type="submit" size="sm">
                        Add note
                        <KeyboardShortcut
                            keys="mod+enter"
                            allowInFields
                            className="text-current opacity-80"
                        />
                    </Button>
                </div>
            </form>
        </div>
    );
}
