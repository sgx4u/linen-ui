"use client";

import { type JSX, useState } from "react";

import {
    DropdownMenuItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
} from "@/components/ui/dropdown-menu";
import {
    KeyboardShortcut,
    shortcutPlatform,
} from "@/components/ui/keyboard-shortcut";
import {
    Menubar,
    MenubarContent,
    MenubarMenu,
    MenubarTrigger,
} from "@/components/ui/menubar";
import { Textarea } from "@/components/ui/textarea";

const START = "Every component is a file in your project, so you can read it and change it.";

const SNIPPETS = [
    { label: "Install command", text: "npx linen-ui add menubar" },
    { label: "Link to the docs", text: "[Menubar](/docs/elements/menubar)" },
    { label: "Heading", text: "## Menubar" },
];

const FONTS = [
    { value: "font-sans", label: "Sans" },
    { value: "font-serif", label: "Serif" },
    { value: "font-mono", label: "Mono" },
];

export function MenubarEditorDemo(): JSX.Element {
    const [versions, setVersions] = useState([START]);
    const [current, setCurrent] = useState(0);
    const [font, setFont] = useState("font-sans");

    const text = versions[current] ?? "";
    const canUndo = current > 0;
    const canRedo = current < versions.length - 1;

    /** Keeps the new text as a step that Undo can go back from. */
    const write = (next: string): void => {
        if (next === text) return;
        setVersions([...versions.slice(0, current + 1), next]);
        setCurrent(current + 1);
    };
    const undo = (): void => {
        if (canUndo) setCurrent(current - 1);
    };
    const redo = (): void => {
        if (canRedo) setCurrent(current + 1);
    };

    return (
        <div className="w-full max-w-lg overflow-hidden rounded-xl border">
            <Menubar
                label="Page editor"
                className="w-full rounded-none border-0 border-b"
            >
                <MenubarMenu>
                    <MenubarTrigger className="rounded-md">Edit</MenubarTrigger>
                    <MenubarContent className="w-60">
                        <DropdownMenuItem
                            disabled={!canUndo}
                            hint={<KeyboardShortcut keys="mod+z" />}
                            onSelect={undo}
                        >
                            Undo
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            disabled={!canRedo}
                            hint={<KeyboardShortcut keys="mod+shift+z" />}
                            onSelect={redo}
                        >
                            Redo
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuSub label="Change case">
                            <DropdownMenuItem
                                onSelect={() => write(text.toLowerCase())}
                            >
                                lower case
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onSelect={() => write(text.toUpperCase())}
                            >
                                UPPER CASE
                            </DropdownMenuItem>
                        </DropdownMenuSub>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            tone="danger"
                            disabled={text === ""}
                            onSelect={() => write("")}
                        >
                            Clear the text
                        </DropdownMenuItem>
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger className="rounded-md">
                        Insert
                    </MenubarTrigger>
                    <MenubarContent className="w-60">
                        {SNIPPETS.map((snippet) => (
                            <DropdownMenuItem
                                key={snippet.label}
                                onSelect={() =>
                                    write(`${text}\n${snippet.text}`.trim())
                                }
                            >
                                {snippet.label}
                            </DropdownMenuItem>
                        ))}
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger className="rounded-md">Font</MenubarTrigger>
                    <MenubarContent className="w-44">
                        <DropdownMenuRadioGroup
                            label="Font"
                            value={font}
                            onValueChange={setFont}
                        >
                            {FONTS.map(({ value, label }) => (
                                <DropdownMenuRadioItem
                                    key={value}
                                    value={value}
                                    className={value}
                                >
                                    {label}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </MenubarContent>
                </MenubarMenu>
            </Menubar>

            <Textarea
                aria-label="Page text"
                variant="ghost"
                rows={5}
                value={text}
                className={`rounded-none p-4 focus-visible:-outline-offset-2 ${font}`}
                onChange={(event) => write(event.target.value)}
                onKeyDown={(event) => {
                    const isMod =
                        shortcutPlatform() === "apple"
                            ? event.metaKey
                            : event.ctrlKey;
                    if (!isMod) return;
                    if (event.key.toLowerCase() !== "z") return;

                    event.preventDefault();
                    if (event.shiftKey) redo();
                    else undo();
                }}
            />
        </div>
    );
}
