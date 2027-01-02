import type { JSX } from "react";

import { RangeCalendarModule } from "@/components/ui/calendar-module";

export function CalendarRangeModuleDemo(): JSX.Element {
    return <RangeCalendarModule label="Review days" months={2} />;
}
