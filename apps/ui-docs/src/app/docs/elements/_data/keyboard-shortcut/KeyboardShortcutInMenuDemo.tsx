"use client";

import { type JSX, useState } from "react";
import {
    CopyIcon,
    EllipsisIcon,
    FileTextIcon,
    FolderInputIcon,
    PencilIcon,
    Trash2Icon,
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

export function KeyboardShortcutInMenuDemo(): JSX.Element {
    const [status, setStatus] = useState("Open the menu, then press its keys.");

    return (
        <div className="flex w-full max-w-md items-center gap-2 rounded-xl border p-3">
            <div className="rounded-full bg-muted-accent p-3">
                <FileTextIcon className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">Installation</p>
                <p role="status" className="text-sm text-muted-foreground">
                    {status}
                </p>
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Actions of the page"
                >
                    <EllipsisIcon aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-68">
                    <DropdownMenuItem
                        hint={<KeyboardShortcut keys="f2" />}
                        onSelect={() => setStatus("Renamed.")}
                    >
                        <PencilIcon className="size-4" aria-hidden="true" />
                        Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        hint={<KeyboardShortcut keys="mod+d" />}
                        onSelect={() => setStatus("Duplicated.")}
                    >
                        <CopyIcon className="size-4" aria-hidden="true" />
                        Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        hint={<KeyboardShortcut keys="mod+shift+m" />}
                        onSelect={() => setStatus("Moved to Guides.")}
                    >
                        <FolderInputIcon
                            className="size-4"
                            aria-hidden="true"
                        />
                        Move to Guides
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        tone="danger"
                        hint={
                            <KeyboardShortcut
                                keys="delete"
                                className="text-current"
                            />
                        }
                        onSelect={() => setStatus("Moved to the trash.")}
                    >
                        <Trash2Icon className="size-4" aria-hidden="true" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
