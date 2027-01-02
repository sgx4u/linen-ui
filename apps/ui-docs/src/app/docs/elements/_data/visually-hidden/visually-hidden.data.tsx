import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the VisuallyHidden. */
const element: DocsElementType = {
    demo: {
        file: "VisuallyHiddenDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Skip link",
            file: "VisuallyHiddenSkipLinkDemo.tsx",
        },
        {
            title: "Links",
            file: "VisuallyHiddenLinksDemo.tsx",
        },
        {
            title: "Symbols",
            file: "VisuallyHiddenSymbolsDemo.tsx",
        },
        {
            title: "Status message",
            file: "VisuallyHiddenStatusDemo.tsx",
        },
    ],
    modules: [],
    api: ["VisuallyHidden"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Visually Hidden element.",
        },
    ],
};

export default element;
