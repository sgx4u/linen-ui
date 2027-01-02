import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ActionDial. */
const element: DocsElementType = {
    demo: {
        file: "ActionDialDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Direction",
            file: "ActionDialDirectionDemo.tsx",
        },
        {
            title: "Variants",
            file: "ActionDialVariantsDemo.tsx",
        },
        {
            title: "Offset, hover and closing",
            file: "ActionDialBehaviorDemo.tsx",
        },
    ],
    modules: [
        {
            title: "ActionDialModule",
            file: "ActionDialModuleDemo.tsx",
        },
    ],
    api: [
        "ActionDial",
        "ActionDialTrigger",
        "ActionDialContent",
        "ActionDialItem",
        "ActionDialModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Action Dial element.",
        },
    ],
};

export default element;
