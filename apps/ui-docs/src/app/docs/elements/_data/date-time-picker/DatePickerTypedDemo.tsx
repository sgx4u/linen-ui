import type { JSX } from "react";

import {
    DatePicker,
    DatePickerCalendar,
    DatePickerClose,
    DatePickerContent,
    DatePickerInput,
    DatePickerTime,
    DatePickerTrigger,
    DateRangePicker,
    DateTimePicker,
} from "@/components/ui/date-time-picker";

export function DatePickerTypedDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xs gap-4">
            <DatePicker label="Day of the review">
                <DatePickerTrigger />
                <DatePickerContent>
                    <DatePickerInput />
                    <DatePickerCalendar />
                </DatePickerContent>
            </DatePicker>
            <DateTimePicker label="Start of the call">
                <DatePickerTrigger />
                <DatePickerContent>
                    <DatePickerInput
                        aria-label="Type a day and a time"
                        placeholder="Type a day and a time"
                        hint="Try “friday at 5pm” or “in 2 hours”"
                    />
                    <div className="flex flex-wrap justify-center gap-3">
                        <DatePickerCalendar />
                        <DatePickerTime />
                    </div>
                    <DatePickerClose />
                </DatePickerContent>
            </DateTimePicker>
            <DateRangePicker label="Days off">
                <DatePickerTrigger />
                <DatePickerContent>
                    <DatePickerInput
                        aria-label="Type the days"
                        placeholder="Type the days"
                        hint="Try “next week” or “Jan 4-8”"
                    />
                    <DatePickerCalendar />
                </DatePickerContent>
            </DateRangePicker>
        </div>
    );
}
