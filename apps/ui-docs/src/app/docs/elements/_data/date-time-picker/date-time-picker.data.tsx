import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

import { BrowserOnly } from "@/app/docs/_components/BrowserOnly";

/** The page of the DateTimePicker. */
const element: DocsElementType = {
    demo: {
        file: "DateTimePickerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Date with shortcuts",
            file: "DatePickerShortcutsDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "Type the date",
            file: "DatePickerTypedDemo.tsx",
        },
        {
            title: "Date range",
            file: "DateRangePickerDemo.tsx",
        },
        {
            title: "Start and end",
            file: "DateTimePickerRangeDemo.tsx",
        },
        {
            title: "Limits",
            file: "DateTimePickerLimitsDemo.tsx",
        },
        {
            title: "Formats",
            file: "DateTimePickerFormatsDemo.tsx",
        },
        {
            title: "Clearable",
            file: "DateTimePickerClearableDemo.tsx",
        },
        {
            title: "In a form",
            file: "DateTimePickerFormDemo.tsx",
        },
    ],
    modules: [
        {
            title: "DateTimePicker Module",
            file: "DateTimePickerModuleDemo.tsx",
        },
    ],
    api: [
        "DateTimePicker",
        "DatePicker",
        "DateRangePicker",
        "DatePickerTrigger",
        "DatePickerContent",
        "DatePickerInput",
        "DatePickerCalendar",
        "DatePickerTime",
        "DatePickerClear",
        "DatePickerClose",
        "DateTimePickerModule",
        "DatePickerModule",
        "DateRangePickerModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Date Time Picker element.",
        },
    ],
};

export default element;
