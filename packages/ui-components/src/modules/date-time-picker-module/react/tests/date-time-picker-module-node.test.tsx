import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { expect, onTestFinished, test, vi } from "vitest";
import { TimePickerModule } from "../../../time-picker-module/react/time-picker-module.js";
import { DatePickerModule } from "../date-picker-module.js";
import { DateRangePickerModule } from "../date-range-picker-module.js";
import { DateTimePickerModule } from "../date-time-picker-module.js";

/** A `Date` of a page that is drawn in advance, which has no present moment. */
class DateWithoutNow extends Date {
    constructor(...given: [] | [number | string | Date]) {
        if (given.length === 0) throw new Error("It read the clock.");
        super(...given);
    }
    static override now(): number {
        throw new Error("It read the clock.");
    }
}

test.each<[string, ReactElement]>([
    ["DatePickerModule", <DatePickerModule label="Day" />],
    ["DateRangePickerModule", <DateRangePickerModule label="Days" />],
    ["DateTimePickerModule", <DateTimePickerModule label="Start" />],
    ["TimePickerModule", <TimePickerModule label="Time" min="09:00" />],
])(
    "an empty %s that is closed is drawn on the server without the clock",
    (_, picker) => {
        vi.stubGlobal("Date", DateWithoutNow);
        onTestFinished(() => {
            vi.unstubAllGlobals();
        });

        expect(renderToString(picker)).toContain("button");
    },
);
