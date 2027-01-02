"use client";

import { type JSX, useState } from "react";
import { FileTextIcon } from "lucide-react";

import {
    FileInput,
    FileInputDescription,
    FileInputTitle,
} from "@/components/ui/file-input";

export function FileInputCompactDemo(): JSX.Element {
    const [files, setFiles] = useState<readonly File[]>([]);
    const [file] = files;

    return (
        <FileInput
            name="notes"
            accept=".md,.txt"
            value={files}
            onValueChange={setFiles}
            className="max-w-md flex-row justify-start gap-2 p-3 text-start"
        >
            <span className="rounded-md bg-muted-accent p-2">
                <FileTextIcon className="size-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
                <FileInputTitle className="truncate">
                    {file?.name ?? "Release notes"}
                </FileInputTitle>
                <FileInputDescription>
                    A Markdown or a text file
                </FileInputDescription>
            </span>
            <span className="rounded-md border px-3 py-1.5 font-medium">
                {file === undefined ? "Choose" : "Change"}
            </span>
        </FileInput>
    );
}
