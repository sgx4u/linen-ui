import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Textarea. */
const element: DocsElementType = {
    demo: {
        file: "TextareaDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "TextareaVariantsDemo.tsx",
        },
        {
            title: "States",
            file: "TextareaStatesDemo.tsx",
        },
        {
            title: "Sizes",
            file: "TextareaSizesDemo.tsx",
        },
        {
            title: "Resize",
            file: "TextareaResizeDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Field Module",
            file: "TextareaFieldModuleDemo.tsx",
        },
    ],
    api: ["Textarea"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Textarea element.",
        },
    ],
};

export default element;
