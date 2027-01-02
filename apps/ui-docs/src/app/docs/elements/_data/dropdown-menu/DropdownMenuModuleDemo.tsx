"use client";

import type { JSX } from "react";
import { FileCodeIcon, LinkIcon, TerminalIcon } from "lucide-react";

import { DropdownMenuModule } from "@/components/ui/dropdown-menu-module";
import { toasts } from "@/components/ui/toast";

/** Copies some text, and says so once it is copied. */
function copy(name: string, text: string): void {
    void navigator.clipboard.writeText(text).then(() => {
        toasts.add({ title: `${name} copied`, status: "success" });
    });
}

export function DropdownMenuModuleDemo(): JSX.Element {
    return (
        <DropdownMenuModule
            label="Copy"
            triggerProps={{ variant: "outline" }}
            contentProps={{ className: "w-60" }}
            items={[
                { value: "button", type: "label", content: "Button" },
                {
                    value: "command",
                    content: (
                        <>
                            <TerminalIcon
                                aria-hidden="true"
                                className="size-4"
                            />
                            Add command
                        </>
                    ),
                    onSelect: () =>
                        copy("Command", "npx linen-ui@latest add button"),
                },
                {
                    value: "import",
                    content: (
                        <>
                            <FileCodeIcon
                                aria-hidden="true"
                                className="size-4"
                            />
                            Import line
                        </>
                    ),
                    onSelect: () =>
                        copy(
                            "Import line",
                            'import { Button } from "@/components/ui/button";',
                        ),
                },
                { value: "line", type: "separator" },
                {
                    value: "link",
                    content: (
                        <>
                            <LinkIcon aria-hidden="true" className="size-4" />
                            Link to its page
                        </>
                    ),
                    onSelect: () =>
                        copy(
                            "Link",
                            `${window.location.origin}/docs/elements/button`,
                        ),
                },
            ]}
        />
    );
}
