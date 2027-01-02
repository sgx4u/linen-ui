import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the JsonViewer. */
const element: DocsElementType = {
    demo: {
        file: "JsonViewerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Every kind of value",
            file: "JsonViewerTypesDemo.tsx",
        },
        {
            title: "Open at any depth",
            file: "JsonViewerDepthDemo.tsx",
        },
        {
            title: "Long lists",
            file: "JsonViewerLargeDemo.tsx",
        },
        {
            title: "From text",
            file: "JsonViewerEditorDemo.tsx",
        },
        {
            title: "Your own words",
            file: "JsonViewerWordsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "JSON Viewer Module",
            file: "JsonViewerModuleDemo.tsx",
        },
    ],
    api: ["JsonViewer", "JsonViewerModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the JSON Viewer module.",
        },
    ],
};

export default element;
