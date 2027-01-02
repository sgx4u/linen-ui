import type { JSX } from "react";

import {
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

import { Cursor, Live, Plane, Scene } from "../frame";

function Editor(): JSX.Element {
    return (
        <div className="p-6">
            <Menubar label="Editor" className="w-max">
                <MenubarMenu>
                    <MenubarTrigger>File</MenubarTrigger>
                    <MenubarContent className="w-64">
                        <DropdownMenuItem
                            hint={<KeyboardShortcut keys="mod+n" />}
                        >
                            New page
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            hint={<KeyboardShortcut keys="mod+o" />}
                        >
                            Open…
                        </DropdownMenuItem>
                        <DropdownMenuSub label="Open recent">
                            <DropdownMenuItem>globals.css</DropdownMenuItem>
                        </DropdownMenuSub>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            hint={<KeyboardShortcut keys="mod+s" />}
                        >
                            Save
                        </DropdownMenuItem>
                        <DropdownMenuItem>Version history</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem tone="danger">
                            Move to trash
                        </DropdownMenuItem>
                    </MenubarContent>
                </MenubarMenu>
                {["Edit", "View", "Insert", "Help"].map((name) => (
                    <MenubarMenu key={name}>
                        <MenubarTrigger>{name}</MenubarTrigger>
                        <MenubarContent>
                            <DropdownMenuItem>{name}</DropdownMenuItem>
                        </MenubarContent>
                    </MenubarMenu>
                ))}
            </Menubar>
        </div>
    );
}

export const live = { editor: Editor };

export const actions = [
    { type: "click", target: "[role=menuitem]", live: "editor" },
    {
        type: "hover",
        target: "[role=menu] [role=menuitem] >> nth=1",
        live: "editor",
    },
] as const;

export default function MenubarScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={1} pattern="grid">
            <Plane x={640} y={370} scale={1.95} rotate={6}>
                <Live name="editor" width={380} height={370} />
            </Plane>
            <Cursor x={590} y={240} />
        </Scene>
    );
}
