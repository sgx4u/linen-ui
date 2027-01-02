import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Container. */
const element: DocsElementType = {
    demo: {
        file: "ContainerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Sizes",
            file: "ContainerSizesDemo.tsx",
        },
        {
            title: "Page sections",
            file: "ContainerSectionsDemo.tsx",
        },
        {
            title: "For reading",
            file: "ContainerReadingDemo.tsx",
        },
        {
            title: "On your own element",
            file: "ContainerAsChildDemo.tsx",
        },
    ],
    modules: [],
    api: ["Container"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Container element.",
        },
    ],
};

export default element;
