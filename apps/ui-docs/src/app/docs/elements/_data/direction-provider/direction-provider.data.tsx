import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the DirectionProvider. */
const element: DocsElementType = {
    demo: {
        file: "DirectionProviderDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Side by side",
            file: "DirectionProviderSideBySideDemo.tsx",
        },
        {
            title: "Nested",
            file: "DirectionProviderNestedDemo.tsx",
        },
        {
            title: "With menus",
            file: "DirectionProviderMenuDemo.tsx",
        },
        {
            title: "In your own component",
            file: "DirectionProviderHookDemo.tsx",
        },
    ],
    modules: [],
    api: ["DirectionProvider"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Direction Provider element.",
        },
    ],
};

export default element;
