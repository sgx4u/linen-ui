import type { JSX } from "react";

import {
    DatePickerModule,
    DateRangePickerModule,
    DateTimePickerModule,
} from "@/components/ui/date-time-picker-module";

export function DateTimePickerModuleDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-lg grid-cols-1 gap-4 tablet:grid-cols-2">
            <div>
                <DateTimePickerModule
                    label="Release on"
                    name="release"
                    defaultValue="2027-01-29T10:00"
                    hour12
                />
            </div>
            <div>
                <DatePickerModule
                    label="Stop adding features on"
                    name="freeze"
                    defaultValue="2027-01-22"
                />
            </div>
            <div className="tablet:col-span-2">
                <DateRangePickerModule
                    label="Test it on"
                    name="test"
                    placeholder="Pick the days"
                />
            </div>
        </div>
    );
}
