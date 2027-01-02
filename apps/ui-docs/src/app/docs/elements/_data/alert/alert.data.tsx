import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Alert. */
const element: DocsElementType = {
    demo: { file: "AlertDefaultDemo.tsx" },
    examples: [
        {
            title: "Status",
            file: "AlertStatusDemo.tsx",
        },
        {
            title: "Variants",
            file: "AlertVariantsDemo.tsx",
        },
        {
            title: "Errors of a form",
            file: "AlertFormDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Alert Module",
            file: "AlertModuleDemo.tsx",
        },
    ],
    api: [
        "Alert",
        "AlertIcon",
        "AlertContent",
        "AlertTitle",
        "AlertDescription",
        "AlertActions",
        "AlertClose",
        "AlertModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Alert element.",
        },
    ],
};

export default element;
