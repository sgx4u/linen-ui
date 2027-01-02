import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the NumberTicker. */
const element: DocsElementType = {
    demo: {
        file: "NumberTickerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Formats",
            file: "NumberTickerFormatsDemo.tsx",
        },
        {
            title: "In a set of metrics",
            file: "NumberTickerStatsDemo.tsx",
        },
        {
            title: "Count from a number",
            file: "NumberTickerStartDemo.tsx",
        },
        {
            title: "A clock",
            file: "NumberTickerClockDemo.tsx",
        },
    ],
    modules: [],
    api: ["NumberTicker"],
    changelog: [
        { version: "v1.2.0", description: "Added the Number Ticker element." },
    ],
};

export default element;
