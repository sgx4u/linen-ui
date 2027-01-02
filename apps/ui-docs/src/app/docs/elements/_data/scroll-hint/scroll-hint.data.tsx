import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ScrollHint. */
const element: DocsElementType = {
    demo: {
        file: "ScrollHintDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Horizontal",
            file: "ScrollHintHorizontalDemo.tsx",
        },
        {
            title: "Both directions",
            file: "ScrollHintBothDemo.tsx",
        },
        {
            title: "Fade color",
            file: "ScrollHintFadeColorDemo.tsx",
        },
        {
            title: "Fade size",
            file: "ScrollHintFadeSizeDemo.tsx",
        },
    ],
    modules: [],
    api: ["ScrollHint"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Scroll Hint element.",
        },
    ],
};

export default element;
