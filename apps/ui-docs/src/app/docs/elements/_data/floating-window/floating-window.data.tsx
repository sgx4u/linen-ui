import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Floating Window. */
const element: DocsElementType = {
    demo: {
        file: "FloatingWindowDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Picture in picture",
            file: "FloatingWindowPictureDemo.tsx",
        },
        {
            title: "Several windows",
            file: "FloatingWindowStackingDemo.tsx",
        },
        {
            title: "Fixed size",
            file: "FloatingWindowFixedDemo.tsx",
        },
        {
            title: "Minimized",
            file: "FloatingWindowMinimizedDemo.tsx",
        },
        {
            title: "In a section",
            file: "FloatingWindowSectionDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Floating Window Module",
            file: "FloatingWindowModuleDemo.tsx",
        },
    ],
    api: [
        "FloatingWindow",
        "FloatingWindowTrigger",
        "FloatingWindowContent",
        "FloatingWindowHeader",
        "FloatingWindowTitle",
        "FloatingWindowBody",
        "FloatingWindowMinimize",
        "FloatingWindowMaximize",
        "FloatingWindowClose",
        "FloatingWindowModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Floating Window element.",
        },
    ],
};

export default element;
