import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the InlineCitation. */
const element: DocsElementType = {
    demo: {
        file: "InlineCitationDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Several sources",
            file: "InlineCitationSourcesDemo.tsx",
        },
        {
            title: "With a quote",
            file: "InlineCitationQuoteDemo.tsx",
        },
        {
            title: "In a reply",
            file: "InlineCitationReplyDemo.tsx",
        },
        {
            title: "Numbers and a list",
            file: "InlineCitationNumbersDemo.tsx",
        },
        {
            title: "In a table",
            file: "InlineCitationTableDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Inline Citation Module",
            file: "InlineCitationModuleDemo.tsx",
        },
    ],
    api: ["InlineCitation", "InlineCitationModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Inline Citation module.",
        },
    ],
};

export default element;
