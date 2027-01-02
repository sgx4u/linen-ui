import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Toast. */
const element: DocsElementType = {
    demo: { file: "ToastDefaultDemo.tsx" },
    examples: [
        {
            title: "In your layout",
            description: "An app needs one Toaster, in its root layout. Without it, no message shows.",
            file: "ToastLayoutDemo.tsx",
        },
        {
            title: "Variants",
            file: "ToastVariantsDemo.tsx",
        },
        {
            title: "Action",
            file: "ToastActionDemo.tsx",
        },
        {
            title: "Stack",
            file: "ToastStackDemo.tsx",
        },
        {
            title: "Positions",
            file: "ToastPositionsDemo.tsx",
        },
        {
            title: "Promise",
            file: "ToastPromiseDemo.tsx",
        },
        {
            title: "Loading",
            file: "ToastLoadingDemo.tsx",
        },
        {
            title: "Duration",
            file: "ToastDurationDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Toast Module",
            file: "ToastModuleDemo.tsx",
        },
    ],
    api: [
        "Toast",
        "ToastIcon",
        "ToastContent",
        "ToastTitle",
        "ToastDescription",
        "ToastAction",
        "ToastClose",
        "Toaster",
        "ToastModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Toast element.",
        },
    ],
};

export default element;
