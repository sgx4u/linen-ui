import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the RadioGroup. */
const element: DocsElementType = {
    demo: {
        file: "RadioGroupDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Cards with icons",
            file: "RadioGroupCardsDemo.tsx",
        },
        {
            title: "Cards with more text",
            file: "RadioGroupDescriptionsDemo.tsx",
        },
        {
            title: "Colors",
            file: "RadioGroupColorsDemo.tsx",
        },
        {
            title: "In a form",
            file: "RadioGroupFormDemo.tsx",
        },
        {
            title: "Orientation",
            file: "RadioGroupOrientationDemo.tsx",
        },
        {
            title: "Variants",
            file: "RadioGroupVariantsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "RadioGroupSizesDemo.tsx",
        },
        {
            title: "Disabled",
            file: "RadioGroupDisabledDemo.tsx",
        },
        {
            title: "Options",
            file: "RadioGroupOptionsDemo.tsx",
        },
    ],
    modules: [],
    api: ["RadioGroup", "RadioGroupItem", "RadioGroupCard"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Radio Group element.",
        },
    ],
};

export default element;
