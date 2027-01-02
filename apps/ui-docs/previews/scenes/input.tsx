import type { JSX } from "react";

import { Input } from "@/components/ui/input";

import { Cursor, Panel, Plane, Scene } from "../frame";

export const actions = [
    { type: "click", target: "[name=page-title]" },
    { type: "press", value: "End" },
] as const;

export default function InputScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={4} pattern="dots">
            <Plane x={630} y={340} scale={2.45} tiltY={-18}>
                <Panel className="w-90 space-y-4">
                    <Input
                        label="Project name"
                        state="success"
                        defaultValue="my-docs-site"
                    />
                    <Input
                        label="Page title"
                        name="page-title"
                        defaultValue="Getting started"
                    />
                    <Input
                        label="Address"
                        state="danger"
                        defaultValue="First Steps!"
                    />
                </Panel>
            </Plane>
            <Cursor x={800} y={350} size={60} />
        </Scene>
    );
}
