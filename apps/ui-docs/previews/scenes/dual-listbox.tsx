import type { JSX } from "react";

import {
    DualListbox,
    DualListboxActions,
    DualListboxHeading,
    DualListboxList,
    DualListboxPanel,
} from "@/components/ui/dual-listbox";

import { Cursor, Panel, Plane, Scene } from "../frame";

const OPTIONS = [
    "Read the docs",
    "Add a component",
    "Change the theme",
    "Write tests",
    "Run commands",
    "Open a review",
    "Publish a release",
];

export const actions = [
    { type: "click", target: "[role=option]:has-text('Change the theme')" },
    { type: "click", target: "[role=option]:has-text('Run commands')" },
] as const;

export default function DualListboxScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={5} pattern="grid">
            <Plane x={600} y={338} width={560} scale={1.85}>
                <Panel>
                    <DualListbox
                        label="What an AI agent may do"
                        options={OPTIONS}
                        defaultValue={[
                            "Read the docs",
                            "Add a component",
                            "Write tests",
                        ]}
                    >
                        <DualListboxPanel side="source">
                            <DualListboxHeading>
                                Ask me first
                            </DualListboxHeading>
                            <DualListboxList
                                label="Ask me first"
                                className="h-48"
                            />
                        </DualListboxPanel>
                        <DualListboxActions />
                        <DualListboxPanel side="destination">
                            <DualListboxHeading>Do it alone</DualListboxHeading>
                            <DualListboxList
                                label="Do it alone"
                                className="h-48"
                            />
                        </DualListboxPanel>
                    </DualListbox>
                </Panel>
            </Plane>
            <Cursor x={610} y={320} />
        </Scene>
    );
}
