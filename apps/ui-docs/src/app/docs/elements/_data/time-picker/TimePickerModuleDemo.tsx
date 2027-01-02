import type { JSX } from "react";

import { TimePickerModule } from "@/components/ui/time-picker-module";

export function TimePickerModuleDemo(): JSX.Element {
    return (
        <div className="mx-auto grid w-full max-w-lg gap-4 mobile:grid-cols-2">
            <div>
                <TimePickerModule
                    label="12 hours"
                    defaultValue="06:00"
                    hour12
                />
            </div>
            <div>
                <TimePickerModule
                    label="With seconds"
                    defaultValue="06:00:30"
                    seconds
                />
            </div>
            <div>
                <TimePickerModule
                    label="09:00 to 17:30, every 15 minutes"
                    defaultValue="09:00"
                    min="09:00"
                    max="17:30"
                    minuteStep={15}
                />
            </div>
            <div>
                <TimePickerModule
                    label="Stepper view"
                    defaultValue="14:30"
                    view="stepper"
                />
            </div>
        </div>
    );
}
