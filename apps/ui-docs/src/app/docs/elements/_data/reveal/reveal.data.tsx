import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Reveal. */
const element: DocsElementType = {
    demo: { file: "RevealDefaultDemo.tsx" },
    examples: [
        {
            title: "Effects",
            file: "RevealEffectsDemo.tsx",
        },
        {
            title: "One after another",
            file: "RevealStaggerDemo.tsx",
        },
        {
            title: "Each time it is in view",
            file: "RevealRepeatDemo.tsx",
        },
    ],
    modules: [],
    api: ["Reveal"],
    changelog: [
        { version: "v1.2.0", description: "Added the Reveal element." },
    ],
};

export default element;
