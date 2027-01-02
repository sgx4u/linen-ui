import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Dialog. */
const element: DocsElementType = {
    demo: { file: "DialogDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "DialogVariantsDemo.tsx",
        },
        {
            title: "Confirmation",
            file: "DialogConfirmationDemo.tsx",
        },
        {
            title: "Sizes",
            file: "DialogSizesDemo.tsx",
        },
        {
            title: "Choose a picture",
            file: "DialogPickerDemo.tsx",
        },
        {
            title: "In steps",
            file: "DialogTourDemo.tsx",
        },
        {
            title: "Controlled",
            file: "DialogSpecialDemo.tsx",
        },
        {
            title: "Long content",
            file: "DialogScrollHintDemo.tsx",
        },
        {
            title: "In a section",
            file: "DialogSectionDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Dialog Module",
            file: "DialogModuleDemo.tsx",
        },
    ],
    api: [
        "Dialog",
        "DialogTrigger",
        "DialogContent",
        "DialogTitle",
        "DialogDescription",
        "DialogClose",
        "DialogModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Dialog element.",
        },
    ],
};

export default element;
