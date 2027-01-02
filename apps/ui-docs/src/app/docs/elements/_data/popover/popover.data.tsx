import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Popover. */
const element: DocsElementType = {
    demo: { file: "PopoverDefaultDemo.tsx" },
    examples: [
        {
            title: "Save or cancel",
            file: "PopoverPartsDemo.tsx",
        },
        {
            title: "With a form",
            file: "PopoverFormDemo.tsx",
        },
        {
            title: "On a picture",
            file: "PopoverPictureDemo.tsx",
        },
        {
            title: "Sides",
            file: "PopoverSidesDemo.tsx",
        },
        {
            title: "Variants",
            file: "PopoverVariantsDemo.tsx",
        },
        {
            title: "Hover",
            file: "PopoverHoverDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Popover Module",
            file: "PopoverModuleDemo.tsx",
        },
    ],
    api: [
        "Popover",
        "PopoverTrigger",
        "PopoverContent",
        "PopoverTitle",
        "PopoverDescription",
        "PopoverClose",
        "PopoverModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Popover element.",
        },
    ],
};

export default element;
