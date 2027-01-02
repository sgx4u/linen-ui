import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Trace. */
const element: DocsElementType = {
    demo: { file: "TraceDefaultDemo.tsx" },
    examples: [
        {
            title: "Status",
            file: "TraceStatusDemo.tsx",
        },
        {
            title: "Open while running",
            file: "TraceOpenWhileRunningDemo.tsx",
        },
        {
            title: "Links and dialogs",
            file: "TraceLinksDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Trace Module",
            file: "TraceModuleDemo.tsx",
        },
    ],
    api: [
        "Trace",
        "TraceItem",
        "TraceLine",
        "TraceTrigger",
        "TraceLink",
        "TraceIcon",
        "TraceTitle",
        "TraceDescription",
        "TraceContent",
        "TraceModule",
        "TraceItemModule",
    ],
    changelog: [{ version: "v1.2.0", description: "Added the Trace element." }],
};

export default element;
