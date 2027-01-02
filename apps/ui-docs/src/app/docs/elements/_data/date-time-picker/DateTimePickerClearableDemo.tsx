import type { JSX } from "react";

import {
    DatePickerModule,
    DateTimePickerModule,
} from "@/components/ui/date-time-picker-module";

export function DateTimePickerClearableDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-64 gap-4">
            <DatePickerModule
                label="Hide the release until"
                defaultValue="2027-01-18"
                clearable
            />
            <DateTimePickerModule
                label="Send a reminder"
                defaultValue="2027-01-18T09:00"
                clearable
                clearProps={{ children: "No reminder" }}
            />
        </div>
    );
}
