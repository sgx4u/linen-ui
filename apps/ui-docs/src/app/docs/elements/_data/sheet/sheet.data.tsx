import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Sheet. */
const element: DocsElementType = {
    demo: { file: "SheetDefaultDemo.tsx" },
    examples: [
        {
            title: "Closes only by its buttons",
            file: "SheetVariantsDemo.tsx",
        },
        {
            title: "Sides",
            file: "SheetSidesDemo.tsx",
        },
        {
            title: "Sizes",
            file: "SheetSizesDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Sheet Module",
            file: "SheetModuleDemo.tsx",
        },
    ],
    api: ["Sheet", "SheetContent", "SheetModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Sheet element.",
        },
    ],
};

export default element;
