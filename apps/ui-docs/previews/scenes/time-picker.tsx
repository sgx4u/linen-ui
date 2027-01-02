import type { JSX } from "react";

import {
    TimePicker,
    TimePickerColumns,
    TimePickerContent,
    TimePickerInput,
    TimeStepper,
} from "@/components/ui/time-picker";

import { Cursor, Live, Panel, Plane, Scene } from "../frame";

function Picker(): JSX.Element {
    return (
        <div className="flex justify-center p-6">
            <div className="w-64">
                <TimePicker label="Review starts" defaultValue="14:30" hour12>
                    <TimePickerInput />
                    <TimePickerContent>
                        <TimePickerColumns />
                    </TimePickerContent>
                </TimePicker>
            </div>
        </div>
    );
}

export const live = { picker: Picker };

export const actions = [
    { type: "click", target: "[data-slot=time-picker-open]", live: "picker" },
] as const;

export default function TimePickerScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={9} pattern="rings">
            <Plane x={410} y={385} scale={2.2}>
                <Live name="picker" width={320} height={360} />
            </Plane>
            <Plane x={925} y={350} scale={2.5} rotate={8}>
                <Panel>
                    <TimeStepper
                        aria-label="Dark theme starts"
                        role="group"
                        value="18:00"
                        onValueChange={() => undefined}
                    />
                </Panel>
            </Plane>
            <Cursor x={425} y={475} />
        </Scene>
    );
}
