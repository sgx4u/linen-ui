import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Attachment. */
const element: DocsElementType = {
    demo: {
        file: "AttachmentDefaultDemo.tsx",
    },
    examples: [
        {
            title: "States",
            file: "AttachmentStatesDemo.tsx",
        },
        {
            title: "In a message",
            file: "AttachmentMessageDemo.tsx",
        },
        {
            title: "File types",
            file: "AttachmentTypesDemo.tsx",
        },
        {
            title: "Compact",
            file: "AttachmentCompactDemo.tsx",
        },
        {
            title: "Image",
            file: "AttachmentImageDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Attachment Module",
            file: "AttachmentModuleDemo.tsx",
        },
    ],
    api: [
        "Attachment",
        "AttachmentMedia",
        "AttachmentContent",
        "AttachmentTitle",
        "AttachmentDescription",
        "AttachmentActions",
        "AttachmentModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Attachment element.",
        },
    ],
};

export default element;
