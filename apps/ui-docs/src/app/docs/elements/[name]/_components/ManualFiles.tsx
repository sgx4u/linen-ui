"use client";

import { type JSX, useState } from "react";

import { SiteText } from "@/app/_components/site/SiteText";
import { CodeBlockModule } from "@/components/ui/code-block-module";

/** Gives the name of a file, with its folder when that is another than the first. */
function getFileName(path: string, firstPath: string): string {
    const folder = path.slice(0, path.lastIndexOf("/"));

    return firstPath.startsWith(`${folder}/`)
        ? path.slice(folder.length + 1)
        : path.split("/").slice(-2).join("/");
}

/** Renders the files to copy for an element, and where the open one goes. */
export function ManualFiles({
    files,
}: {
    /** The files, by their place in the app. */
    files: Array<{ path: string; code: string }>;
}): JSX.Element {
    const tabs = files.map(({ path, code }) => ({
        name: getFileName(path, files[0]?.path ?? ""),
        path,
        code,
    }));
    const [selected, setSelected] = useState(tabs[0]?.name ?? "");
    const selectedPath = tabs.find(({ name }) => name === selected)?.path;

    return (
        <>
            <SiteText className="mbs-3 wrap-anywhere">
                @/{selectedPath}
            </SiteText>
            <CodeBlockModule
                files={tabs}
                value={selected}
                onValueChange={setSelected}
                className="mbs-1.5"
            />
        </>
    );
}
