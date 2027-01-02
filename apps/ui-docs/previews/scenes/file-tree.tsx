import type { JSX } from "react";

import { FileTree } from "@/components/ui/file-tree";

import { Cursor, Panel, Plane, Scene } from "../frame";

const FILES = [
    { path: "app/page.tsx", status: "modified", additions: 6, deletions: 2 },
    { path: "app/globals.css" },
    { path: "components/ui/button.tsx" },
    { path: "components/ui/card.tsx", status: "added", additions: 24 },
    { path: "components/ui/dialog.tsx" },
    { path: "components/cover-card.tsx", status: "deleted", deletions: 18 },
    { path: "package.json" },
] as const;

export const actions = [
    { type: "hover", target: "[role=treeitem]:has-text('card.tsx') >> nth=0" },
] as const;

export default function FileTreeScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={3} pattern="grid">
            <Plane
                x={600}
                y={342}
                width={340}
                scale={1.78}
                tiltY={18}
                tiltX={5}
            >
                <Panel className="p-3">
                    <FileTree
                        label="Project files"
                        files={FILES}
                        defaultSelected="app/page.tsx"
                    />
                </Panel>
            </Plane>
            <Cursor x={640} y={430} />
        </Scene>
    );
}
