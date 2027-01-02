import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Checkpoint. */
const element: DocsElementType = {
    demo: {
        file: "CheckpointDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Icons and words",
            file: "CheckpointIconsDemo.tsx",
        },
        {
            title: "Asks first",
            file: "CheckpointConfirmDemo.tsx",
        },
        {
            title: "In a conversation",
            file: "CheckpointConversationDemo.tsx",
        },
    ],
    modules: [],
    api: ["Checkpoint"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Checkpoint module.",
        },
    ],
};

export default element;
