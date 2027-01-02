import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Tooltip. */
const element: DocsElementType = {
    demo: { file: "TooltipDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "TooltipVariantsDemo.tsx",
        },
        {
            title: "Sides",
            file: "TooltipSidesDemo.tsx",
        },
        {
            title: "In text",
            file: "TooltipTextDemo.tsx",
        },
        {
            title: "Triggers",
            file: "TooltipTriggersDemo.tsx",
        },
        {
            title: "Sizes",
            file: "TooltipSizesDemo.tsx",
        },
        {
            title: "Delay",
            file: "TooltipDelayDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Tooltip Module",
            file: "TooltipModuleDemo.tsx",
        },
    ],
    api: ["Tooltip", "TooltipTrigger", "TooltipContent", "TooltipModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Tooltip element.",
        },
    ],
};

export default element;
