"use client";

import { type JSX, useState } from "react";

import { BookOpenIcon, CopyIcon, FilePlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CommandDialogModule } from "@/components/ui/command-module";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { Text } from "@/components/ui/text";
import { toasts } from "@/components/ui/toast";

export function CommandDialogModuleDemo(): JSX.Element {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" onClick={() => setOpen(true)}>
                Search actions
            </Button>
            <Text variant="small" className="flex items-center gap-1.5">
                or press <KeyboardShortcut keys="mod+j" />
            </Text>
            <CommandDialogModule
                label="Actions"
                keys="mod+j"
                open={open}
                onOpenChange={setOpen}
                options={[
                    {
                        value: "add",
                        label: "Add a component",
                        icon: <FilePlusIcon />,
                        hint: <KeyboardShortcut keys="alt+n" />,
                    },
                    {
                        value: "copy",
                        label: "Copy import",
                        icon: <CopyIcon />,
                        hint: <KeyboardShortcut keys="alt+c" />,
                    },
                    {
                        value: "docs",
                        label: "Open the docs",
                        icon: <BookOpenIcon />,
                        hint: <KeyboardShortcut keys="mod+p" />,
                    },
                ]}
                onSelect={({ label }) => {
                    toasts.add({ title: label, status: "success" });
                }}
            />
        </div>
    );
}
