import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Resizable. */
const element: DocsElementType = {
    demo: {
        file: "ResizableDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Files and code",
            file: "ResizableFilesDemo.tsx",
        },
        {
            title: "Vertical",
            file: "ResizableVerticalDemo.tsx",
        },
        {
            title: "Narrow sidebar",
            file: "ResizableSidebarDemo.tsx",
        },
        {
            title: "Test a width",
            file: "ResizablePreviewDemo.tsx",
        },
        {
            title: "Compare pictures",
            file: "ResizableCompareDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Resizable Module",
            file: "ResizableModuleDemo.tsx",
        },
    ],
    api: ["Resizable", "ResizablePanel", "ResizableHandle", "ResizableModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Resizable element.",
        },
    ],
};

export default element;
