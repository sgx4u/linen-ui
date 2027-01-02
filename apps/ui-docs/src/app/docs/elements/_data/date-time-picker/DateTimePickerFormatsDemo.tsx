import type { JSX } from "react";

import {
    DatePickerCalendar,
    DatePickerClose,
    DatePickerContent,
    DatePickerTime,
    DatePickerTrigger,
    DateTimePicker,
} from "@/components/ui/date-time-picker";
import { DateTimePickerModule } from "@/components/ui/date-time-picker-module";

const MOMENT = "2027-01-12T15:30";

export function DateTimePickerFormatsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-lg grid-cols-1 gap-4 tablet:grid-cols-2">
            <div>
                <DateTimePickerModule
                    label="12 hours"
                    defaultValue={MOMENT}
                    hour12
                />
            </div>
            <div>
                <DateTimePickerModule label="24 hours" defaultValue={MOMENT} />
            </div>
            <div>
                <DateTimePickerModule
                    label="With seconds"
                    defaultValue={`${MOMENT}:45`}
                    seconds
                />
            </div>
            <div>
                <DateTimePicker
                    label="In German"
                    defaultValue={MOMENT}
                    locale="de"
                    weekStart={1}
                    labels={{ hour: "Stunde", minute: "Minute" }}
                >
                    <DatePickerTrigger lang="de" />
                    <DatePickerContent lang="de">
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <DatePickerCalendar />
                            <DatePickerTime />
                        </div>
                        <DatePickerClose>Fertig</DatePickerClose>
                    </DatePickerContent>
                </DateTimePicker>
            </div>
        </div>
    );
}
