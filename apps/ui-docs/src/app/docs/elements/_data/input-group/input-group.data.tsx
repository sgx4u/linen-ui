import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the InputGroup. */
const element: DocsElementType = {
    demo: {
        file: "InputGroupDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "InputGroupVariantsDemo.tsx",
        },
        {
            title: "Words and units",
            file: "InputGroupTextDemo.tsx",
        },
        {
            title: "With a button",
            file: "InputGroupButtonDemo.tsx",
        },
        {
            title: "With a menu",
            file: "InputGroupMenuDemo.tsx",
        },
        {
            title: "Textarea",
            file: "InputGroupTextareaDemo.tsx",
        },
        {
            title: "States",
            file: "InputGroupStatesDemo.tsx",
        },
        {
            title: "Sizes",
            file: "InputGroupSizesDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Input Group Module",
            file: "InputGroupModuleDemo.tsx",
        },
    ],
    api: [
        "InputGroup",
        "InputGroupAddon",
        "InputGroupInput",
        "InputGroupTextarea",
        "InputGroupModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Input Group element.",
        },
    ],
};

export default element;
