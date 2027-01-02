"use client";

import { type JSX, useState } from "react";
import { CopyIcon, FileTextIcon, PlusIcon, Undo2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

const FIRST_PAGES = ["Introduction", "Installation", "Styling", "Commands"];

export function KeyboardShortcutButtonsDemo(): JSX.Element {
    const [pages, setPages] = useState(FIRST_PAGES);
    const isFull = pages.length === 5;

    function add(name: string): void {
        setPages((previous) => [...previous, name]);
    }

    return (
        <div className="w-full max-w-xl space-y-3">
            <div className="flex flex-wrap gap-2">
                <Button
                    size="sm"
                    disabled={isFull}
                    focusableWhenDisabled
                    onClick={() => add("New page")}
                >
                    <PlusIcon aria-hidden="true" />
                    New page
                    <KeyboardShortcut
                        keys="alt+n"
                        variant="filled"
                        className="text-current *:bg-primary-dark"
                    />
                </Button>
                <Button
                    size="sm"
                    variant="outline"
                    disabled={isFull}
                    focusableWhenDisabled
                    onClick={() => add(`${pages.at(-1)} copy`)}
                >
                    <CopyIcon aria-hidden="true" />
                    Duplicate
                    <KeyboardShortcut keys="alt+d" variant="filled" />
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    disabled={pages.length === FIRST_PAGES.length}
                    focusableWhenDisabled
                    onClick={() =>
                        setPages((previous) => previous.slice(0, -1))
                    }
                >
                    <Undo2Icon aria-hidden="true" />
                    Undo
                    <KeyboardShortcut keys="mod+z" />
                </Button>
            </div>
            <ul
                aria-label="Pages"
                className="min-h-56 divide-y rounded-xl border text-sm"
            >
                {pages.map((page, index) => (
                    <li
                        // Two pages can have the same name.
                        key={index}
                        className="flex h-11 items-center gap-2 px-4"
                    >
                        <FileTextIcon
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <span className="truncate">{page}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
