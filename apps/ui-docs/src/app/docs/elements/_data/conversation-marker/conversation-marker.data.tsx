import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ConversationMarker. */
const element: DocsElementType = {
    demo: {
        file: "ConversationMarkerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "ConversationMarkerVariantsDemo.tsx",
        },
        {
            title: "Status",
            file: "ConversationMarkerStatusDemo.tsx",
        },
        {
            title: "With a button",
            file: "ConversationMarkerActionDemo.tsx",
        },
        {
            title: "New messages",
            file: "ConversationMarkerUnreadDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Conversation Marker Module",
            file: "ConversationMarkerModuleDemo.tsx",
        },
    ],
    api: [
        "ConversationMarker",
        "ConversationMarkerIcon",
        "ConversationMarkerContent",
        "ConversationMarkerModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Conversation Marker element.",
        },
    ],
};

export default element;
