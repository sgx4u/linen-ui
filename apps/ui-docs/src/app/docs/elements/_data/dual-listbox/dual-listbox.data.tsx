import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the DualListbox. */
const element: DocsElementType = {
    demo: {
        file: "DualListboxDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Columns of a table",
            file: "DualListboxColumnsDemo.tsx",
        },
        {
            title: "With a search",
            file: "DualListboxSearchDemo.tsx",
        },
        {
            title: "Orientation",
            file: "DualListboxOrientationDemo.tsx",
        },
        {
            title: "Required in a form",
            file: "DualListboxFormDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Dual Listbox Module",
            file: "DualListboxModuleDemo.tsx",
        },
    ],
    api: [
        "DualListbox",
        "DualListboxPanel",
        "DualListboxHeading",
        "DualListboxList",
        "DualListboxActions",
        "DualListboxMoveAllToDestination",
        "DualListboxMoveToDestination",
        "DualListboxMoveToSource",
        "DualListboxMoveAllToSource",
        "DualListboxModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Dual Listbox element.",
        },
    ],
};

export default element;
