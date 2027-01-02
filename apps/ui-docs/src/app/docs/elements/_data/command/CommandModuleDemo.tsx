"use client";

import type { JSX } from "react";
import {
    CopyIcon,
    FileCodeIcon,
    PlusIcon,
    RefreshCwIcon,
    TrashIcon,
} from "lucide-react";

import { CommandModule } from "@/components/ui/command-module";
import { toasts } from "@/components/ui/toast";

export function CommandModuleDemo(): JSX.Element {
    return (
        <CommandModule
            label="Actions"
            placeholder="What do you want to do?"
            className="max-w-md border"
            options={[
                {
                    value: "add",
                    label: "Add a component",
                    description: "Copies its files into your project",
                    icon: <PlusIcon />,
                    keywords: ["install", "new"],
                    group: "Components",
                },
                {
                    value: "update",
                    label: "Update a component",
                    description: "Gets the latest version of its files",
                    icon: <RefreshCwIcon />,
                    group: "Components",
                },
                {
                    value: "remove",
                    label: "Remove a component",
                    description: "Choose a component first",
                    icon: <TrashIcon />,
                    keywords: ["delete"],
                    group: "Components",
                    disabled: true,
                },
                {
                    value: "import",
                    label: "Copy the import",
                    icon: <CopyIcon />,
                    group: "Current file",
                },
                {
                    value: "source",
                    label: "Open the source",
                    icon: <FileCodeIcon />,
                    keywords: ["code"],
                    group: "Current file",
                },
            ]}
            onSelect={({ label }) => {
                toasts.add({ title: label, status: "success" });
            }}
        />
    );
}
