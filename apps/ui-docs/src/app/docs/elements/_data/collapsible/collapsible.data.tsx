import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Collapsible. */
const element: DocsElementType = {
    demo: {
        file: "CollapsibleDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "CollapsibleVariantsDemo.tsx",
        },
        {
            title: "Your own icon",
            file: "CollapsibleIconDemo.tsx",
        },
        {
            title: "Show more",
            file: "CollapsibleMoreDemo.tsx",
        },
        {
            title: "In a form",
            file: "CollapsibleFormDemo.tsx",
        },
        {
            title: "Disabled",
            file: "CollapsibleDisabledDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Collapsible Module",
            file: "CollapsibleModuleDemo.tsx",
        },
        {
            title: "Show More: after some lines",
            file: "CollapsibleShowMoreDemo.tsx",
        },
        {
            title: "Show More: after a height",
            file: "CollapsibleShowMoreHeightDemo.tsx",
        },
        {
            title: "Show More: controlled",
            file: "CollapsibleShowMoreControlledDemo.tsx",
        },
    ],
    api: [
        "Collapsible",
        "CollapsibleTrigger",
        "CollapsibleContent",
        "CollapsibleModule",
        "ShowMore",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Collapsible element.",
        },
    ],
};

export default element;
