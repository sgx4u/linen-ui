import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the EventCalendar. */
const element: DocsElementType = {
    demo: {
        file: "EventCalendarDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Week",
            file: "EventCalendarWeekDemo.tsx",
        },
        {
            title: "Day with events at the same time",
            file: "EventCalendarDayDemo.tsx",
        },
        {
            title: "Agenda",
            file: "EventCalendarAgendaDemo.tsx",
        },
        {
            title: "Add an event",
            file: "EventCalendarSlotDemo.tsx",
        },
        {
            title: "Language and week start",
            file: "EventCalendarLanguageDemo.tsx",
        },
        {
            title: "Filter by team",
            file: "EventCalendarFilterDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Event Calendar Module",
            file: "EventCalendarModuleDemo.tsx",
        },
    ],
    api: [
        "EventCalendar",
        "EventCalendarHeader",
        "EventCalendarTitle",
        "EventCalendarPrevious",
        "EventCalendarNext",
        "EventCalendarToday",
        "EventCalendarViews",
        "EventCalendarView",
        "EventCalendarEvent",
        "EventCalendarModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Event Calendar element.",
        },
    ],
};

export default element;
