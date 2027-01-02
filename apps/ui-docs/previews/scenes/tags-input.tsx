import type { JSX } from "react";

import { TagsInput } from "@/components/ui/tags-input";

import { Cursor, Live, Plane, Scene } from "../frame";

const LOOKS: Record<string, "success-light" | "warn-light" | "danger-light"> = {
    Button: "success-light",
    Dialog: "warn-light",
    Tabs: "danger-light",
};

function Field(): JSX.Element {
    return (
        <div className="p-6">
            <div className="rounded-2xl border bg-card p-6">
                <TagsInput
                    label="In this release"
                    size="lg"
                    options={[
                        "Button",
                        "Card",
                        "Calendar",
                        "Carousel",
                        "Dialog",
                        "Tabs",
                    ]}
                    defaultValue={["Button", "Dialog", "Tabs"]}
                    tagVariant={(tag) => LOOKS[tag] ?? "muted-outline"}
                />
            </div>
        </div>
    );
}

export const live = { field: Field };

export const actions = [
    { type: "fill", target: "input", live: "field", value: "Ca" },
    { type: "hover", target: "[role=option] >> nth=1", live: "field" },
] as const;

export default function TagsInputScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={2} pattern="grid">
            <Plane x={600} y={380} scale={2.1}>
                <Live name="field" width={440} height={310} />
            </Plane>
            <Cursor x={560} y={430} />
        </Scene>
    );
}
