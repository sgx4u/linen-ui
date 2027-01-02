import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Breadcrumb. */
const element: DocsElementType = {
    demo: {
        file: "BreadcrumbDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Collapse",
            file: "BreadcrumbCollapseDemo.tsx",
        },
        {
            title: "Separator",
            file: "BreadcrumbSeparatorDemo.tsx",
        },
        {
            title: "With icons",
            file: "BreadcrumbIconsDemo.tsx",
        },
        {
            title: "With a menu",
            file: "BreadcrumbMenuDemo.tsx",
        },
        {
            title: "In a page header",
            file: "BreadcrumbHeaderDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Breadcrumb Module",
            file: "BreadcrumbModuleDemo.tsx",
        },
    ],
    api: [
        "Breadcrumb",
        "BreadcrumbItem",
        "BreadcrumbSeparator",
        "BreadcrumbModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Breadcrumb element.",
        },
    ],
};

export default element;
