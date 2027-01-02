import type { JSX } from "react";

import { Indicators } from "@/components/ui/indicators";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Panel, Plane, Scene } from "../frame";

const FIELDS = [
    { id: "name", label: "Project name", value: "my-docs-site" },
    { id: "folder", label: "Folder", value: "components/ui" },
];

export default function IndicatorsScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={6} pattern="dots">
            <Plane x={640} y={345} scale={2.8} rotate={5}>
                <Panel className="w-80 space-y-4">
                    {FIELDS.map(({ id, label, value }) => (
                        <div key={id} className="flex flex-col gap-2">
                            <Label htmlFor={id} className="text-base">
                                {label} <Indicators />
                            </Label>
                            <Input id={id} defaultValue={value} />
                        </div>
                    ))}
                    <p className="text-sm text-muted-foreground">
                        Fill in every field with a <Indicators label="star" />.
                    </p>
                </Panel>
            </Plane>
        </Scene>
    );
}
