import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the NumberInput. */
const element: DocsElementType = {
    demo: {
        file: "NumberInputDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Currency, percent and units",
            file: "NumberInputFormatsDemo.tsx",
        },
        {
            title: "Buttons",
            file: "NumberInputControlsDemo.tsx",
        },
        {
            title: "Decimals and steps",
            file: "NumberInputStepsDemo.tsx",
        },
        {
            title: "Minimum and maximum",
            file: "NumberInputLimitsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "NumberInputSizesDemo.tsx",
        },
        {
            title: "In a form",
            file: "NumberInputFormDemo.tsx",
        },
    ],
    modules: [],
    api: ["NumberInput"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Number Input module.",
        },
    ],
};

export default element;
