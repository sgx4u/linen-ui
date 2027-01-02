"use client";

import { type JSX, useState } from "react";
import {
    CheckIcon,
    FileCodeIcon,
    FileTextIcon,
    PaletteIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    SelectionArea,
    SelectionAreaItem,
} from "@/components/ui/selection-area";

const FILES = [
    { id: "button.tsx", icon: FileCodeIcon },
    { id: "card.tsx", icon: FileCodeIcon },
    { id: "dialog.tsx", icon: FileCodeIcon },
    { id: "globals.css", icon: PaletteIcon },
    { id: "readme.md", icon: FileTextIcon },
];

export function SelectionAreaFilesDemo(): JSX.Element {
    const [files, setFiles] = useState(FILES);
    const [picked, setPicked] = useState<readonly string[]>([]);

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            {files.length > 0 ? (
                <SelectionArea
                    label="Project files"
                    className="flex-col flex-nowrap gap-2 p-6"
                    picked={picked}
                    onPickedChange={setPicked}
                >
                    {files.map(({ id, icon: Icon }) => (
                        <SelectionAreaItem
                            key={id}
                            id={id}
                            className="group flex cursor-pointer items-center gap-2 border-transparent hover:bg-muted-accent aria-selected:border-transparent aria-selected:bg-muted-light"
                        >
                            <Icon
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                            {id}
                            <CheckIcon
                                className="ms-auto hidden size-4 shrink-0 group-aria-selected:block"
                                aria-hidden="true"
                            />
                        </SelectionAreaItem>
                    ))}
                </SelectionArea>
            ) : (
                <p className="rounded-xl border p-6 text-center text-sm">
                    No files left
                </p>
            )}
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    disabled={picked.length === 0}
                    focusableWhenDisabled
                    onClick={() => {
                        setFiles(
                            files.filter(({ id }) => !picked.includes(id)),
                        );
                        setPicked([]);
                    }}
                >
                    {picked.length === 0 ? "Remove" : `Remove ${picked.length}`}
                </Button>
                {files.length < FILES.length && (
                    <Button variant="ghost" onClick={() => setFiles(FILES)}>
                        Bring back
                    </Button>
                )}
            </div>
        </div>
    );
}
