import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the AutoComplete. */
const element: DocsElementType = {
    demo: {
        file: "AutoCompleteDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Suggestions from a server",
            file: "AutoCompleteServerDemo.tsx",
        },
        {
            title: "Several labels",
            file: "AutoCompleteLabelsDemo.tsx",
        },
        {
            title: "Email address",
            file: "AutoCompleteEmailDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Auto Complete Module",
            file: "AutoCompleteModuleDemo.tsx",
        },
    ],
    api: [
        "AutoComplete",
        "AutoCompleteInput",
        "AutoCompleteContent",
        "AutoCompleteItem",
        "AutoCompleteGroup",
        "AutoCompleteGroupLabel",
        "AutoCompleteModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Auto Complete element.",
        },
    ],
};

export default element;
