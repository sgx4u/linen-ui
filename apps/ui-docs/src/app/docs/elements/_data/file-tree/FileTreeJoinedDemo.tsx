import type { JSX } from "react";

import { FileTree } from "@/components/ui/file-tree";

const FILES = [
    "apps/website/src/app/docs/layout.tsx",
    "apps/website/src/app/docs/page.tsx",
    "apps/website/src/lib/date.ts",
    "packages/theme/styles/globals.css",
];

export function FileTreeJoinedDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-4 tablet:grid-cols-2">
            <div className="space-y-1.5">
                <p className="ps-2 text-sm font-medium">Joined</p>
                <FileTree label="Joined" files={FILES} />
            </div>
            <div className="space-y-1.5">
                <p className="ps-2 text-sm font-medium">
                    Each folder on its own row
                </p>
                <FileTree
                    label="Each folder on its own row"
                    files={FILES}
                    collapseSingle={false}
                />
            </div>
        </div>
    );
}
