import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Pagination. */
const element: DocsElementType = {
    demo: {
        file: "PaginationDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Truncated",
            file: "PaginationManyPagesDemo.tsx",
        },
        {
            title: "Variants",
            file: "PaginationVariantsDemo.tsx",
        },
        {
            title: "Previous and next",
            file: "PaginationWordsDemo.tsx",
        },
        {
            title: "With an input",
            file: "PaginationWithInputDemo.tsx",
        },
        {
            title: "With a list",
            file: "PaginationListDemo.tsx",
        },
        {
            title: "Links",
            file: "PaginationLinksDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Pagination Module",
            file: "PaginationModuleDemo.tsx",
        },
    ],
    api: [
        "Pagination",
        "PaginationJump",
        "PaginationContent",
        "PaginationItem",
        "PaginationLink",
        "PaginationPrevious",
        "PaginationNext",
        "PaginationEllipsis",
        "PaginationPages",
        "PaginationModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Pagination element.",
        },
    ],
};

export default element;
