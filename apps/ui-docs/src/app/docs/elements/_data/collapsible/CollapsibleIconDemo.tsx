"use client";

import { type JSX, useState } from "react";
import { FileCodeIcon, FolderIcon, FolderOpenIcon } from "lucide-react";

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";

const files = ["button.tsx", "button-definition.ts", "index.ts"];

export function CollapsibleIconDemo(): JSX.Element {
    const [isOpen, setIsOpen] = useState(true);
    const Folder = isOpen ? FolderOpenIcon : FolderIcon;

    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setIsOpen}
            className="max-w-xs"
        >
            <CollapsibleTrigger hideArrow>
                <span className="flex items-center gap-1.5">
                    <Folder className="size-4" aria-hidden="true" />
                    components/ui/button
                </span>
            </CollapsibleTrigger>
            <CollapsibleContent className="p-0">
                <ul className="ms-5 flex flex-col border-s ps-3 text-sm text-muted-foreground">
                    {files.map((file) => (
                        <li
                            key={file}
                            className="flex min-h-8 items-center gap-2"
                        >
                            <FileCodeIcon
                                className="size-4"
                                aria-hidden="true"
                            />
                            {file}
                        </li>
                    ))}
                </ul>
            </CollapsibleContent>
        </Collapsible>
    );
}
