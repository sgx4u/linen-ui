import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the HoverCard. */
const element: DocsElementType = {
    demo: {
        file: "HoverCardDefaultDemo.tsx",
    },
    examples: [
        {
            title: "By an author's name",
            file: "HoverCardAuthorDemo.tsx",
        },
        {
            title: "Preview in a list",
            file: "HoverCardListDemo.tsx",
        },
        {
            title: "Code in a text",
            file: "HoverCardCodeDemo.tsx",
        },
        {
            title: "Sides",
            file: "HoverCardSideDemo.tsx",
        },
        {
            title: "Align",
            file: "HoverCardAlignDemo.tsx",
        },
        {
            title: "Delay",
            file: "HoverCardDelayDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Hover Card Module",
            file: "HoverCardModuleDemo.tsx",
        },
    ],
    api: [
        "HoverCard",
        "HoverCardTrigger",
        "HoverCardContent",
        "HoverCardModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Hover Card element.",
        },
    ],
};

export default element;
