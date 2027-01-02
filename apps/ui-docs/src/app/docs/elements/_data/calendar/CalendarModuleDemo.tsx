"use client";

import type { JSX } from "react";
import { currentDay } from "@/components/ui/calendar";
import { CalendarModule } from "@/components/ui/calendar-module";

export function CalendarModuleDemo(): JSX.Element {
    return <CalendarModule label="Date" defaultValue={currentDay()} />;
}
