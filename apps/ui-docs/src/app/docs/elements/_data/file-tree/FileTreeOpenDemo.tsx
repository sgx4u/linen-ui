import type { JSX } from "react";

import { FileTree } from "@/components/ui/file-tree";

const FILES = [
    "app/docs/page.tsx",
    "app/layout.tsx",
    "components/ui/button.tsx",
    "components/ui/card.tsx",
    "public/cover.webp",
];

export function FileTreeOpenDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-3xl grid-cols-1 gap-4 tablet:grid-cols-3">
            <div className="space-y-1.5">
                <p className="ps-2 text-sm font-medium">All open</p>
                <FileTree label="All open" files={FILES} />
            </div>
            <div className="space-y-1.5">
                <p className="ps-2 text-sm font-medium">One open</p>
                <FileTree
                    label="One open"
                    files={FILES}
                    defaultOpen={["components"]}
                />
            </div>
            <div className="space-y-1.5">
                <p className="ps-2 text-sm font-medium">None open</p>
                <FileTree label="None open" files={FILES} defaultOpen="none" />
            </div>
        </div>
    );
}
