import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the DescriptionList. */
const element: DocsElementType = {
    demo: {
        file: "DescriptionListDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Horizontal",
            file: "DescriptionListHorizontalDemo.tsx",
        },
        {
            title: "Columns",
            file: "DescriptionListColumnsDemo.tsx",
        },
        {
            title: "With actions",
            file: "DescriptionListActionsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "DescriptionListSizesDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Description List Module",
            file: "DescriptionListModuleDemo.tsx",
        },
    ],
    api: [
        "DescriptionList",
        "DescriptionListItem",
        "DescriptionListTerm",
        "DescriptionListDetails",
        "DescriptionListModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Description List element.",
        },
    ],
};

export default element;
