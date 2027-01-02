import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Slot. */
const element: DocsElementType = {
    demo: { file: "SlotDefaultDemo.tsx" },
    examples: [
        {
            title: "Events of both",
            file: "SlotEventsDemo.tsx",
        },
        {
            title: "The child's class wins",
            file: "SlotClassesDemo.tsx",
        },
    ],
    modules: [],
    api: [],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Slot element.",
        },
    ],
};

export default element;
