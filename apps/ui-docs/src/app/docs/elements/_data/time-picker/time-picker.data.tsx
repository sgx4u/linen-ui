import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the TimePicker. */
const element: DocsElementType = {
    demo: {
        file: "TimePickerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Stepper",
            file: "TimePickerStepperDemo.tsx",
        },
        {
            title: "Range",
            file: "TimePickerRangeDemo.tsx",
        },
        {
            title: "Columns",
            file: "TimePickerColumnsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Time Picker Module",
            file: "TimePickerModuleDemo.tsx",
        },
    ],
    api: [
        "TimePicker",
        "PickerField",
        "PickerFieldTrigger",
        "PickerFieldContent",
        "TimeColumns",
        "TimeStepper",
        "TimePickerInput",
        "TimePickerTrigger",
        "TimePickerContent",
        "TimePickerColumns",
        "TimePickerStepper",
        "TimePickerModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Time Picker element.",
        },
    ],
};

export default element;
