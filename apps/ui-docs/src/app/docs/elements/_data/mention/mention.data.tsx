import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Mention. */
const element: DocsElementType = {
    demo: {
        file: "MentionDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Slash commands",
            file: "MentionCommandsDemo.tsx",
        },
        {
            title: "Files in a prompt",
            file: "MentionFilesDemo.tsx",
        },
        {
            title: "Options from a server",
            file: "MentionServerDemo.tsx",
        },
        {
            title: "Several triggers",
            file: "MentionTriggersDemo.tsx",
        },
        {
            title: "One-line field",
            file: "MentionInputDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Mention Module",
            file: "MentionModuleDemo.tsx",
        },
    ],
    api: ["Mention", "MentionModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Mention element.",
        },
    ],
};

export default element;
