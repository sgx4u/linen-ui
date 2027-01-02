import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Chat. */
const element: DocsElementType = {
    demo: { file: "ChatDefaultDemo.tsx" },
    examples: [
        {
            title: "With a checkpoint",
            file: "ChatHistoryDemo.tsx",
        },
        {
            title: "Between people",
            file: "ChatTeamDemo.tsx",
        },
    ],
    modules: [
        {
            title: "ChatModule",
            file: "ChatModuleDemo.tsx",
        },
    ],
    api: [
        "Chat",
        "ChatHeader",
        "ChatMessages",
        "ChatTurn",
        "ChatEmpty",
        "ChatFooter",
        "ChatModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Chat module.",
        },
    ],
};

export default element;
