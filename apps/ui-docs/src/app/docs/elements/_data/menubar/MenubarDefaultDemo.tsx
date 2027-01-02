"use client";

import { type JSX, useState } from "react";

import {
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
} from "@/components/ui/dropdown-menu";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import {
    Menubar,
    MenubarContent,
    MenubarMenu,
    MenubarTrigger,
} from "@/components/ui/menubar";

export function MenubarDefaultDemo(): JSX.Element {
    const [shown, setShown] = useState(["File tree", "Preview"]);

    return (
        <Menubar label="Editor">
            <MenubarMenu>
                <MenubarTrigger>File</MenubarTrigger>
                <MenubarContent className="w-64">
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+n" />}>
                        New page
                    </DropdownMenuItem>
                    <DropdownMenuItem>New from module</DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+o" />}>
                        Open…
                    </DropdownMenuItem>
                    <DropdownMenuSub label="Open recent">
                        <DropdownMenuItem>button.tsx</DropdownMenuItem>
                        <DropdownMenuItem>globals.css</DropdownMenuItem>
                        <DropdownMenuItem>settings/page.tsx</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Clear the list</DropdownMenuItem>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+s" />}>
                        Save
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        hint={<KeyboardShortcut keys="mod+shift+s" />}
                    >
                        Save a copy…
                    </DropdownMenuItem>
                    <DropdownMenuSub label="Copy as">
                        <DropdownMenuItem>React JSX</DropdownMenuItem>
                        <DropdownMenuItem>Page document</DropdownMenuItem>
                        <DropdownMenuItem>Add command</DropdownMenuItem>
                        <DropdownMenuItem>Import line</DropdownMenuItem>
                    </DropdownMenuSub>
                    <DropdownMenuSub label="Share">
                        <DropdownMenuItem>Copy link</DropdownMenuItem>
                        <DropdownMenuItem>Open a pull request</DropdownMenuItem>
                        <DropdownMenuItem>Report an issue…</DropdownMenuItem>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Version history</DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+p" />}>
                        Print…
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem tone="danger">
                        Move to trash
                    </DropdownMenuItem>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger>Edit</MenubarTrigger>
                <MenubarContent className="w-64">
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+z" />}>
                        Undo
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        disabled
                        hint={<KeyboardShortcut keys="mod+shift+z" />}
                    >
                        Redo
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+x" />}>
                        Cut
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+c" />}>
                        Copy
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+v" />}>
                        Paste
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        hint={<KeyboardShortcut keys="mod+shift+v" />}
                    >
                        Paste as plain text
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+a" />}>
                        Select all
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+f" />}>
                        Find and replace…
                    </DropdownMenuItem>
                    <DropdownMenuSub label="Change case">
                        <DropdownMenuItem>lower case</DropdownMenuItem>
                        <DropdownMenuItem>UPPER CASE</DropdownMenuItem>
                        <DropdownMenuItem>Every Word</DropdownMenuItem>
                    </DropdownMenuSub>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger>View</MenubarTrigger>
                <MenubarContent className="w-64">
                    {["File tree", "Preview", "Comments"].map((name) => (
                        <DropdownMenuCheckboxItem
                            key={name}
                            checked={shown.includes(name)}
                            onCheckedChange={(isOn) => {
                                setShown((now) =>
                                    isOn
                                        ? [...now, name]
                                        : now.filter((other) => other !== name),
                                );
                            }}
                        >
                            {name}
                        </DropdownMenuCheckboxItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        hint={<KeyboardShortcut keys="mod+plus" />}
                    >
                        Zoom in
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+-" />}>
                        Zoom out
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+0" />}>
                        Actual size
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem hint={<KeyboardShortcut keys="f11" />}>
                        Full screen
                    </DropdownMenuItem>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger>Insert</MenubarTrigger>
                <MenubarContent className="w-64">
                    <DropdownMenuItem>Gallery…</DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+k" />}>
                        Link…
                    </DropdownMenuItem>
                    <DropdownMenuSub label="Table">
                        <DropdownMenuItem>2 × 2</DropdownMenuItem>
                        <DropdownMenuItem>3 × 3</DropdownMenuItem>
                        <DropdownMenuItem>4 × 4</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Choose a size…</DropdownMenuItem>
                    </DropdownMenuSub>
                    <DropdownMenuItem>Chart…</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        hint={<KeyboardShortcut keys="mod+alt+m" />}
                    >
                        Comment
                    </DropdownMenuItem>
                    <DropdownMenuItem>Code block</DropdownMenuItem>
                    <DropdownMenuItem
                        hint={<KeyboardShortcut keys="mod+enter" />}
                    >
                        Separator
                    </DropdownMenuItem>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger>Help</MenubarTrigger>
                <MenubarContent className="w-64">
                    <DropdownMenuItem href="/docs/releases">
                        Releases
                    </DropdownMenuItem>
                    <DropdownMenuItem href="/docs">
                        Get started
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+/" />}>
                        Keyboard shortcuts
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Report an issue</DropdownMenuItem>
                    <DropdownMenuItem href="/">About linen-ui</DropdownMenuItem>
                </MenubarContent>
            </MenubarMenu>
        </Menubar>
    );
}
