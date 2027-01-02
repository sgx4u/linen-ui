import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Message. */
const element: DocsElementType = {
    demo: { file: "MessageDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "MessageVariantsDemo.tsx",
        },
        {
            title: "Radius",
            file: "MessageRadiusDemo.tsx",
        },
        {
            title: "Picture and link",
            file: "MessageMediaDemo.tsx",
        },
        {
            title: "Reactions",
            file: "MessageReactionsDemo.tsx",
        },
        {
            title: "Sending and typing",
            file: "MessageStatesDemo.tsx",
        },
        {
            title: "Actions",
            file: "MessageActionsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Message Module",
            file: "MessageModuleDemo.tsx",
        },
    ],
    api: [
        "Message",
        "MessageAvatar",
        "MessageBody",
        "MessageName",
        "MessageContent",
        "MessageFooter",
        "MessageAction",
        "MessageCopy",
        "MessageModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Message element.",
        },
    ],
};

export default element;
