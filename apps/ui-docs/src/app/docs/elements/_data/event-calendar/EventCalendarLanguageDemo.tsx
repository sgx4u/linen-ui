import type { JSX } from "react";

import {
    EventCalendar,
    type EventCalendarEventDataType,
} from "@/components/ui/event-calendar";

const EVENTS: EventCalendarEventDataType[] = [
    {
        id: "plan",
        title: "リリース計画",
        start: "2027-01-04T01:00:00Z",
        end: "2027-01-04T02:00:00Z",
    },
    {
        id: "freeze",
        title: "内容の確定",
        start: "2027-01-14",
        end: "2027-01-15",
        allDay: true,
        color: "danger",
    },
    {
        id: "release",
        title: "バージョン 2.0 公開",
        start: "2027-01-18",
        end: "2027-01-18",
        allDay: true,
        color: "success",
    },
];

export function EventCalendarLanguageDemo(): JSX.Element {
    return (
        <EventCalendar
            label="リリース予定"
            events={EVENTS}
            defaultDate="2027-01-18"
            timeZone="Asia/Tokyo"
            locale="ja"
            weekStart={7}
            labels={{
                previous: "前へ",
                next: "次へ",
                today: "今日",
                view: "表示",
                month: "月",
                week: "週",
                day: "日",
                agenda: "予定表",
                allDay: "終日",
                more: "他 {count} 件",
                empty: "予定はありません",
                events: "件の予定",
            }}
        />
    );
}
