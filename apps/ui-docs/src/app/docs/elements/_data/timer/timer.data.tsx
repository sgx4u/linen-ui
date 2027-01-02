import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

import { BrowserOnly } from "@/app/docs/_components/BrowserOnly";

/** The page of the Timer. */
const element: DocsElementType = {
    demo: {
        file: "TimerDefaultDemo.tsx",
        wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
    },
    examples: [
        {
            title: "On end",
            file: "TimerEndDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "Change the moment",
            file: "TimerMomentDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "List",
            file: "TimerListDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
    ],
    modules: [],
    api: ["Timer"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Timer element.",
        },
    ],
};

export default element;
