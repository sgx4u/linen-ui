import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ClickAwayListener. */
const element: DocsElementType = {
    demo: {
        file: "ClickAwayListenerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "With an opener",
            file: "ClickAwayListenerOpenerDemo.tsx",
        },
        {
            title: "Save on click away",
            file: "ClickAwayListenerEditDemo.tsx",
        },
    ],
    modules: [],
    api: ["ClickAwayListener"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Click Away Listener element.",
        },
    ],
};

export default element;
