import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Table. */
const element: DocsElementType = {
    demo: { file: "TableDefaultDemo.tsx" },
    examples: [
        {
            title: "Density",
            file: "TableDensityDemo.tsx",
        },
        {
            title: "List View",
            file: "TableListViewDemo.tsx",
        },
        {
            title: "Scroll Hint",
            file: "TableScrollHintDemo.tsx",
        },
        {
            title: "Footer",
            file: "TableFooterDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Table Module",
            file: "TableModuleDemo.tsx",
        },
    ],
    api: [
        "Table",
        "TableCaption",
        "TableHeader",
        "TableBody",
        "TableFooter",
        "TableRow",
        "TableHead",
        "TableCell",
        "TableModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Table element.",
        },
    ],
};

export default element;
