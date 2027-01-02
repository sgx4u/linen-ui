"use client";

import type { JSX } from "react";
import { isWeekend } from "@sgx4u/date-time";

import { DateTimePickerModule } from "@/components/ui/date-time-picker-module";
import { Text } from "@/components/ui/text";

export function DateTimePickerLimitsDemo(): JSX.Element {
    return (
        <div className="w-full max-w-64 space-y-1.5">
            <DateTimePickerModule
                label="Design review"
                aria-describedby="review-hint"
                defaultValue="2027-01-13T10:30"
                min="2027-01-12T09:00"
                max="2027-02-12T17:00"
                isDayDisabled={(date) => isWeekend({ date, timeZone: "UTC" })}
                minuteStep={15}
                hour12
            />
            <Text id="review-hint" variant="small">
                Monday to Friday, until February 12
            </Text>
        </div>
    );
}
