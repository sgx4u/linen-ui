"use client";

import { type JSX, useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import {
    TreeItem,
    TreeItemContent,
    TreeItemTrigger,
    TreeView,
} from "@/components/ui/tree-view";

const GROUPS = [
    {
        name: "Forms",
        items: [
            { value: "button", label: "Button" },
            { value: "input", label: "Input" },
            { value: "select", label: "Select" },
        ],
    },
    {
        name: "Layout",
        items: [
            { value: "card", label: "Card" },
            { value: "grid", label: "Grid" },
            { value: "stack", label: "Stack" },
        ],
    },
    {
        name: "Overlays",
        items: [
            { value: "dialog", label: "Dialog" },
            { value: "sheet", label: "Sheet" },
            { value: "tooltip", label: "Tooltip" },
        ],
    },
];

export function TreeViewMultipleDemo(): JSX.Element {
    const [chosen, setChosen] = useState<readonly string[]>(["button", "card"]);
    const [copied, setCopied] = useState("");
    const command = `pnpm dlx linen-ui@latest add ${chosen.join(" ")}`;
    const isCopied = copied === command;

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <TreeView
                multiple
                label="Components to add"
                defaultExpanded={["Forms", "Layout"]}
                value={chosen}
                onValueChange={(next) => {
                    // A group only opens and closes.
                    setChosen(
                        next.filter(
                            (value) =>
                                !GROUPS.some(({ name }) => name === value),
                        ),
                    );
                }}
            >
                {GROUPS.map(({ name, items }) => (
                    <TreeItem key={name} value={name}>
                        <TreeItemTrigger className="font-medium">
                            {name}
                        </TreeItemTrigger>
                        <TreeItemContent>
                            {items.map(({ value, label }) => (
                                <TreeItem key={value} value={value}>
                                    <TreeItemTrigger
                                        icon={
                                            <CheckIcon
                                                className={cn(
                                                    "size-4",
                                                    !chosen.includes(value) &&
                                                        "opacity-0",
                                                )}
                                                aria-hidden="true"
                                            />
                                        }
                                    >
                                        {label}
                                    </TreeItemTrigger>
                                </TreeItem>
                            ))}
                        </TreeItemContent>
                    </TreeItem>
                ))}
            </TreeView>
            <div className="flex items-center gap-2 rounded-md bg-muted-accent py-1.5 ps-3 pe-1.5 [--button-corner:calc(var(--radius-md)/2)]">
                <code className="min-w-0 flex-1 text-xs break-words">
                    {chosen.length > 0 ? command : "Choose a component."}
                </code>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={chosen.length === 0}
                    aria-label={isCopied ? "Copied" : "Copy the command"}
                    onClick={() => {
                        void navigator.clipboard.writeText(command).then(() => {
                            setCopied(command);
                        });
                    }}
                >
                    {isCopied ? (
                        <CheckIcon aria-hidden="true" />
                    ) : (
                        <CopyIcon aria-hidden="true" />
                    )}
                </Button>
            </div>
        </div>
    );
}
