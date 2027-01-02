import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Loader. */
const element: DocsElementType = {
    demo: { file: "LoaderDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "LoaderVariantsDemo.tsx",
        },
        {
            title: "Sizes and colors",
            file: "LoaderSizesDemo.tsx",
        },
        {
            title: "In buttons",
            file: "LoaderButtonsDemo.tsx",
        },
        {
            title: "In a search field",
            file: "LoaderSearchDemo.tsx",
        },
    ],
    modules: [],
    api: ["Loader"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Loader element.",
        },
    ],
};

export default element;
