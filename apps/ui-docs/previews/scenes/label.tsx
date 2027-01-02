import type { JSX } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Radio } from "@/components/ui/radio";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

const COVERS = [
    { name: "Lake", picture: 81 },
    { name: "Petals", picture: 33 },
];

// A press on the label puts the focus in its field.
export const actions = [{ type: "click", target: "label[for=title]" }] as const;

export default function LabelScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={8} pattern="dots">
            <Plane x={965} y={338} width={190} scale={1.8} rotate={5}>
                <Panel className="space-y-3 p-3">
                    {COVERS.map(({ name, picture }, index) => (
                        <Label
                            key={name}
                            className="relative block overflow-hidden rounded-lg border has-checked:outline-2 has-checked:outline-primary"
                        >
                            <img
                                src={nature(picture)}
                                alt=""
                                className="h-25 w-full object-cover"
                            />
                            <span className="flex items-center justify-between gap-2 px-3 py-2">
                                {name}
                                <Radio
                                    name="cover"
                                    value={name}
                                    defaultChecked={index === 0}
                                />
                            </span>
                        </Label>
                    ))}
                </Panel>
            </Plane>
            <Plane x={425} y={338} width={270} scale={2.5} rotate={-3}>
                <Panel className="space-y-4 p-6">
                    <div className="flex flex-col items-start gap-1.5">
                        <span className="rounded-sm outline-2 outline-offset-3 outline-secondary outline-dashed">
                            <Label htmlFor="title">Page title</Label>
                        </span>
                        <Input
                            id="title"
                            defaultValue="Installation"
                            className="mt-1.5"
                        />
                    </div>
                    <Label className="flex items-center gap-2">
                        <Checkbox defaultChecked />
                        Show in the sidebar
                    </Label>
                    <Label className="flex items-center gap-2">
                        <Checkbox />
                        Allow comments
                    </Label>
                </Panel>
            </Plane>
            <Cursor x={300} y={212} size={64} />
        </Scene>
    );
}
