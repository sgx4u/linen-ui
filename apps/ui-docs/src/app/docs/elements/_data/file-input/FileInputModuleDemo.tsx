"use client";

import { type JSX, useState } from "react";
import { PaletteIcon } from "lucide-react";

import { FileInputModule, FileList } from "@/components/ui/file-input-module";

const START: readonly File[] = [
    new File([":root { --radius: 0.5rem; } ".repeat(90)], "globals.css"),
];

export function FileInputModuleDemo(): JSX.Element {
    const [files, setFiles] = useState(START);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <FileInputModule
                name="theme"
                label="Drop your theme here"
                hint="One CSS file, up to 200 KB. A new one takes its place."
                icon={
                    <span className="mbe-3 rounded-full bg-muted-accent p-3">
                        <PaletteIcon className="size-5" aria-hidden="true" />
                    </span>
                }
                titleProps={{ overLabel: "Release to use it" }}
                accept=".css"
                maxSize={200 * 1024}
                value={files}
                onValueChange={setFiles}
            />
            <FileList
                aria-label="Your theme"
                files={files}
                onFilesChange={setFiles}
            />
        </div>
    );
}
