import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Background. */
const element: DocsElementType = {
    demo: {
        file: "BackgroundDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "BackgroundVariantsDemo.tsx",
        },
        {
            title: "Effects of animated",
            file: "BackgroundEffectsDemo.tsx",
        },
        {
            title: "Shapes of static",
            file: "BackgroundShapesDemo.tsx",
        },
        {
            title: "Textures of static",
            file: "BackgroundTexturesDemo.tsx",
        },
        {
            title: "Patterns",
            file: "BackgroundPatternsDemo.tsx",
        },
        {
            title: "Patterns behind sections",
            file: "BackgroundSectionsDemo.tsx",
        },
        {
            title: "Your own colors, shapes and motion",
            file: "BackgroundCustomDemo.tsx",
        },
    ],
    modules: [],
    api: ["Background"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Background element.",
        },
    ],
};

export default element;
