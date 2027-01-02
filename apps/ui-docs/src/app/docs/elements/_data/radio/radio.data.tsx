import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Radio. */
const element: DocsElementType = {
    demo: { file: "RadioDefaultDemo.tsx" },
    examples: [
        {
            title: "One of several",
            file: "RadioChoiceDemo.tsx",
        },
        {
            title: "Rows",
            file: "RadioRowsDemo.tsx",
        },
        {
            title: "With pictures",
            file: "RadioPicturesDemo.tsx",
        },
        {
            title: "Variants",
            file: "RadioVariantsDemo.tsx",
        },
        {
            title: "States",
            file: "RadioStatesDemo.tsx",
        },
        {
            title: "Sizes",
            file: "RadioSizesDemo.tsx",
        },
        {
            title: "Disabled",
            file: "RadioDisabledDemo.tsx",
        },
    ],
    modules: [],
    api: ["Radio"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Radio element.",
        },
    ],
};

export default element;
