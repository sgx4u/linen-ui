import type { JSX } from "react";

import { NumberInput } from "@/components/ui/number-input";

import { Cursor, Panel, Plane, Scene, nature } from "../frame";

export default function NumberInputScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={2} pattern="dots">
            <Plane x={600} y={338} scale={2.5} rotate={7}>
                <Panel className="w-96 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <NumberInput
                            label="Columns"
                            controls="split"
                            defaultValue={4}
                        />
                        <NumberInput label="Gap" defaultValue={16} step={4} />
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                        {[53, 44, 38, 146].map((picture) => (
                            <img
                                key={picture}
                                src={nature(picture)}
                                alt=""
                                className="aspect-square w-full rounded-md object-cover"
                            />
                        ))}
                    </div>
                </Panel>
            </Plane>
            <Cursor x={553} y={273} />
        </Scene>
    );
}
