import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Select. */
const element: DocsElementType = {
    demo: { file: "SelectDefaultDemo.tsx" },
    examples: [
        {
            title: "Multiple",
            file: "SelectMultipleDemo.tsx",
        },
        {
            title: "With icons",
            file: "SelectIconsDemo.tsx",
        },
        {
            title: "Groups",
            file: "SelectGroupsDemo.tsx",
        },
        {
            title: "Variants",
            file: "SelectVariantsDemo.tsx",
        },
        {
            title: "States",
            file: "SelectStatesDemo.tsx",
        },
        {
            title: "Effects",
            file: "SelectEffectsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Select Module",
            file: "SelectModuleDemo.tsx",
        },
        {
            title: "Multi Select Module",
            file: "MultiSelectModuleDemo.tsx",
        },
        {
            title: "Tree Select",
            file: "SelectTreeDemo.tsx",
        },
        {
            title: "Tree Select with checkboxes",
            file: "SelectTreeMultipleDemo.tsx",
        },
        {
            title: "Tree Select with search",
            file: "SelectTreeSearchDemo.tsx",
        },
    ],
    api: [
        "Select",
        "SelectTrigger",
        "SelectValue",
        "SelectContent",
        "SelectItem",
        "SelectGroup",
        "SelectGroupLabel",
        "SelectEmpty",
        "SelectField",
        "SelectModule",
        "MultiSelectModule",
        "TreeSelect",
        "TreeSelectModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Select element.",
        },
    ],
};

export default element;
