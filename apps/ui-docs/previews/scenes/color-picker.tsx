import { type JSX, useState } from "react";

import { ColorFields, ColorSwatch } from "@/components/ui/color-picker";
import { GradientPickerModule } from "@/components/ui/color-picker-module";

import { Cursor, Panel, Plane, Scene } from "../frame";

const SWATCHES = ["#7c3aed", "#2563eb", "#059669", "#f59e0b", "#dc2626"];

function Fields(): JSX.Element {
    const [color, setColor] = useState("#7c3aed");

    return (
        <ColorFields
            value={color}
            onValueChange={setColor}
            alpha
            swatches={SWATCHES}
        />
    );
}

export default function ColorPickerScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={7} pattern="dots">
            <Plane x={400} y={338} width={280} scale={1.65} rotate={-5}>
                <Panel className="p-4">
                    <Fields />
                </Panel>
            </Plane>
            <Plane x={875} y={350} width={300} scale={1.5} rotate={6}>
                <Panel className="p-4">
                    <GradientPickerModule
                        label="Background"
                        defaultValue={{
                            type: "linear",
                            angle: 135,
                            stops: [
                                { color: "#4f46e5", position: 0 },
                                { color: "#db2777", position: 55 },
                                { color: "#fb923c", position: 100 },
                            ],
                        }}
                    />
                </Panel>
            </Plane>
            <Cursor x={481} y={132} />
        </Scene>
    );
}
