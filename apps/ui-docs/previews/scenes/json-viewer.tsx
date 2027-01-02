import type { JSX } from "react";

import { JsonViewer } from "@/components/ui/json-viewer";

import { Cursor, Panel, Plane, Scene } from "../frame";

const THEME = {
    name: "Ocean",
    colors: { primary: "#2563eb", danger: "#dc2626" },
    radius: 12,
    darkMode: true,
    components: ["Button", "Card", "Dialog"],
};

export const actions = [
    { type: "hover", target: "[role=treeitem] >> nth=3" },
] as const;

export default function JsonViewerScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={2} pattern="grid">
            <Plane x={600} y={360} width={380} scale={2} tiltY={-12}>
                <Panel className="p-2">
                    <JsonViewer
                        label="Theme"
                        value={THEME}
                        defaultExpandedDepth={2}
                    />
                </Panel>
            </Plane>
            <Cursor x={690} y={260} />
        </Scene>
    );
}
