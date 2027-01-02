import type { JSX } from "react";

import { CalendarMonths, RangeCalendar } from "@/components/ui/calendar";

import { Cursor, Panel, Plane, Scene } from "../frame";

export default function CalendarScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={1} pattern="lines">
            <Plane x={600} y={395} scale={2.2}>
                <Panel>
                    <RangeCalendar
                        label="Review days"
                        defaultValue={["2027-03-09", "2027-03-18"]}
                    >
                        <CalendarMonths />
                    </RangeCalendar>
                </Panel>
            </Plane>
            <Cursor x={710} y={445} />
        </Scene>
    );
}
