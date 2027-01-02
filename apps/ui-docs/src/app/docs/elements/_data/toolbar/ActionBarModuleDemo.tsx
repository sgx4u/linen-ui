"use client";

import { useState, type JSX } from "react";
import { FolderInput, Link2, RotateCcw, Trash2 } from "lucide-react";
import { cn } from "linen-ui";

import {
    ActionBar,
    ActionBarClose,
    ActionBarCount,
} from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ToolbarSeparator } from "@/components/ui/toolbar";

const FILES = [
    { name: "Installation", folder: "Guides" },
    { name: "Styling", folder: "Guides" },
    { name: "Components", folder: "Reference" },
    { name: "Releases", folder: "Project" },
];

export function ActionBarModuleDemo(): JSX.Element {
    const [files, setFiles] = useState(FILES);
    const [picked, setPicked] = useState<readonly string[]>([
        "Installation",
        "Styling",
    ]);
    const [done, setDone] = useState("");

    return (
        // The transform keeps the fixed bar inside this box.
        <div className="relative h-80 w-full max-w-lg transform-gpu overflow-hidden rounded-xl border">
            <div className="flex h-11 items-center justify-between border-b px-3">
                <p className="text-sm font-semibold">Docs site pages</p>
                <p role="status" className="text-xs text-muted-foreground">
                    {done}
                </p>
            </div>
            <ul className="divide-y divide-border">
                {files.map(({ name, folder }) => (
                    <li
                        key={name}
                        className={cn(
                            "flex items-center justify-between gap-2 px-3 py-2",
                            picked.includes(name) && "bg-muted-accent",
                        )}
                    >
                        <Checkbox
                            label={name}
                            checked={picked.includes(name)}
                            onCheckedChange={(checked) =>
                                setPicked(
                                    checked
                                        ? [...picked, name]
                                        : picked.filter((it) => it !== name),
                                )
                            }
                        />
                        <span className="text-xs text-muted-foreground">
                            {folder}
                        </span>
                    </li>
                ))}
            </ul>
            {files.length === 0 && (
                <div className="grid justify-center p-6">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFiles(FILES)}
                    >
                        <RotateCcw aria-hidden="true" />
                        Bring the pages back
                    </Button>
                </div>
            )}

            <ActionBar
                inline
                label="Selected pages"
                size="sm"
                open={picked.length > 0}
                onOpenChange={() => setPicked([])}
                className="max-w-full"
            >
                <ActionBarCount>{picked.length} selected</ActionBarCount>
                <ToolbarSeparator />
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDone("Moved to Guides")}
                >
                    <FolderInput aria-hidden="true" />
                    <span className="sr-only mobile:not-sr-only">Move</span>
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDone("Links copied")}
                >
                    <Link2 aria-hidden="true" />
                    <span className="sr-only mobile:not-sr-only">
                        Copy link
                    </span>
                </Button>
                <Button
                    variant="danger-ghost"
                    size="sm"
                    onClick={() => {
                        setFiles(
                            files.filter((it) => !picked.includes(it.name)),
                        );
                        setPicked([]);
                        setDone("Pages deleted");
                    }}
                >
                    <Trash2 aria-hidden="true" />
                    <span className="sr-only mobile:not-sr-only">Delete</span>
                </Button>
                <ToolbarSeparator />
                <ActionBarClose />
            </ActionBar>
        </div>
    );
}
