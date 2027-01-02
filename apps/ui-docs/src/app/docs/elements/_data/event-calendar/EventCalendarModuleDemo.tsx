import type { JSX } from "react";

import { EventCalendarModule } from "@/components/ui/event-calendar-module";

export function EventCalendarModuleDemo(): JSX.Element {
    return (
        <EventCalendarModule
            label="Releases of your app"
            titles={["Release planning", "Writing week", "Content freeze"]}
            starts={["2027-01-04T09:00:00Z", "2027-01-11", "2027-01-21"]}
            ends={["2027-01-04T10:00:00Z", "2027-01-15", "2027-01-22"]}
            colors={["primary", "success", "danger"]}
            hrefs={["/docs/roadmap", "/docs/contributing", "/docs/releases"]}
            defaultDate="2027-01-11"
            timeZone="UTC"
        />
    );
}
