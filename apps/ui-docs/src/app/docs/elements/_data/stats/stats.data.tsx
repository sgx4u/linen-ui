import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Stats. */
const element: DocsElementType = {
    demo: { file: "StatsDefaultDemo.tsx" },
    examples: [
        {
            title: "With trend",
            file: "StatsTrendDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Stats Module",
            file: "StatsModuleDemo.tsx",
        },
    ],
    api: [
        "Stats",
        "StatsLabel",
        "StatsValue",
        "StatsHelper",
        "StatsTrend",
        "StatsModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Stats element.",
        },
    ],
};

export default element;
