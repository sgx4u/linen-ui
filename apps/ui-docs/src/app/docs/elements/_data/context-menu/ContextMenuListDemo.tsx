"use client";

import { type JSX, useState } from "react";
import {
    CopyIcon,
    FileCodeIcon,
    PinIcon,
    PinOffIcon,
    TrashIcon,
} from "lucide-react";

import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const FILES = [
    { name: "button.tsx", pinned: true },
    { name: "card.tsx", pinned: false },
    { name: "dialog.tsx", pinned: false },
    { name: "globals.css", pinned: false },
];

export function ContextMenuListDemo(): JSX.Element {
    const [files, setFiles] = useState(FILES);

    return (
        <ul className="min-h-48 w-full max-w-sm space-y-0.5 rounded-xl border p-1">
            {files.map(({ name, pinned }) => (
                <li key={name}>
                    <ContextMenu>
                        <ContextMenuTrigger
                            tabIndex={0}
                            role="group"
                            aria-label={name}
                            className="flex h-11 items-center gap-2 rounded-[calc(var(--radius-xl)-5px)] px-2 text-sm hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-primary data-[state=open]:bg-muted-accent"
                        >
                            <FileCodeIcon
                                aria-hidden="true"
                                className="size-4 text-muted-foreground"
                            />
                            <span className="flex-1">{name}</span>
                            {pinned && (
                                <PinIcon
                                    aria-label="Pinned"
                                    className="size-4"
                                />
                            )}
                        </ContextMenuTrigger>
                        <ContextMenuContent aria-label={name} className="w-48">
                            <DropdownMenuItem
                                onSelect={() => {
                                    setFiles(
                                        files.map((file) =>
                                            file.name === name
                                                ? { name, pinned: !pinned }
                                                : file,
                                        ),
                                    );
                                }}
                            >
                                {pinned ? (
                                    <PinOffIcon className="size-4" />
                                ) : (
                                    <PinIcon className="size-4" />
                                )}
                                {pinned ? "Unpin" : "Pin"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                disabled={files.some(
                                    (file) => file.name === `copy-of-${name}`,
                                )}
                                onSelect={() => {
                                    setFiles(
                                        files.flatMap((file) =>
                                            file.name === name
                                                ? [
                                                      file,
                                                      {
                                                          name: `copy-of-${name}`,
                                                          pinned: false,
                                                      },
                                                  ]
                                                : [file],
                                        ),
                                    );
                                }}
                            >
                                <CopyIcon className="size-4" />
                                Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                tone="danger"
                                onSelect={() => {
                                    setFiles(
                                        files.filter(
                                            (file) => file.name !== name,
                                        ),
                                    );
                                }}
                            >
                                <TrashIcon className="size-4" />
                                Delete
                            </DropdownMenuItem>
                        </ContextMenuContent>
                    </ContextMenu>
                </li>
            ))}
        </ul>
    );
}
