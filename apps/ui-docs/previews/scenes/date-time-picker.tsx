import type { JSX } from "react";

import {
    DatePickerCalendar,
    DatePickerContent,
    DatePickerTime,
    DatePickerTrigger,
    DateTimePicker,
} from "@/components/ui/date-time-picker";

import { Live, Plane, Scene } from "../frame";

function Picker(): JSX.Element {
    return (
        <div className="flex justify-center p-6">
            <DateTimePicker
                label="Release on"
                defaultValue="2027-01-18T10:30"
                hour12
            >
                <DatePickerTrigger size="lg" className="w-72" />
                <DatePickerContent>
                    <div className="flex items-center gap-4">
                        <DatePickerCalendar />
                        <DatePickerTime />
                    </div>
                </DatePickerContent>
            </DateTimePicker>
        </div>
    );
}

export const live = { picker: Picker };

export const actions = [
    { type: "click", target: "button", live: "picker" },
] as const;

export default function DateTimePickerScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={8} pattern="rings">
            <Plane x={712} y={362} scale={1.65}>
                <Live name="picker" width={600} height={470} />
            </Plane>
        </Scene>
    );
}
