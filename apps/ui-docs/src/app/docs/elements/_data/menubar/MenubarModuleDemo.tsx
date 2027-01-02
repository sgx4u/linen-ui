"use client";

import { type JSX, useState } from "react";

import {
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
} from "@/components/ui/dropdown-menu";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { MenubarModule } from "@/components/ui/menubar-module";

export function MenubarModuleDemo(): JSX.Element {
    const [choices, setChoices] = useState(["Dark mode"]);

    return (
        <MenubarModule
            label="Library"
            items={[
                {
                    label: "Library",
                    contentProps: { className: "w-60" },
                    content: (
                        <>
                            <DropdownMenuItem
                                hint={<KeyboardShortcut keys="mod+n" />}
                            >
                                Add a component…
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                hint={<KeyboardShortcut keys="mod+o" />}
                            >
                                Open the docs…
                            </DropdownMenuItem>
                            <DropdownMenuItem>Recently added</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                Check for updates
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                Remove unused ones
                            </DropdownMenuItem>
                        </>
                    ),
                },
                {
                    label: "Preview",
                    contentProps: { className: "w-60" },
                    content: (
                        <>
                            <DropdownMenuItem
                                hint={<KeyboardShortcut keys="space" />}
                            >
                                Run or pause
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                hint={<KeyboardShortcut keys="mod+right" />}
                            >
                                Next example
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                hint={<KeyboardShortcut keys="mod+left" />}
                            >
                                Previous example
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {["Dark mode", "Right to left"].map((name) => (
                                <DropdownMenuCheckboxItem
                                    key={name}
                                    checked={choices.includes(name)}
                                    onCheckedChange={(isOn) => {
                                        setChoices((now) =>
                                            isOn
                                                ? [...now, name]
                                                : now.filter(
                                                      (other) => other !== name,
                                                  ),
                                        );
                                    }}
                                >
                                    {name}
                                </DropdownMenuCheckboxItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuSub label="Screen width">
                                <DropdownMenuItem>Mobile</DropdownMenuItem>
                                <DropdownMenuItem>Tablet</DropdownMenuItem>
                                <DropdownMenuItem>Desktop</DropdownMenuItem>
                                <DropdownMenuItem>Full width</DropdownMenuItem>
                            </DropdownMenuSub>
                        </>
                    ),
                },
                {
                    label: "Component",
                    contentProps: { className: "w-60" },
                    content: (
                        <>
                            <DropdownMenuItem>
                                Add to the page…
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                hint={<KeyboardShortcut keys="mod+l" />}
                            >
                                Copy the import
                            </DropdownMenuItem>
                            <DropdownMenuItem>View the source</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Go to the docs</DropdownMenuItem>
                            <DropdownMenuItem>
                                Go to the API table
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                Report an issue…
                            </DropdownMenuItem>
                        </>
                    ),
                },
                {
                    label: "Help",
                    contentProps: { className: "w-60" },
                    content: (
                        <>
                            <DropdownMenuItem href="/docs/releases">
                                Releases
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                hint={<KeyboardShortcut keys="mod+/" />}
                            >
                                Keyboard shortcuts
                            </DropdownMenuItem>
                            <DropdownMenuItem>Send feedback</DropdownMenuItem>
                        </>
                    ),
                },
            ]}
        />
    );
}
