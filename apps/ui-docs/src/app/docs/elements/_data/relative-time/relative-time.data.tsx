import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

import { BrowserOnly } from "@/app/docs/_components/BrowserOnly";

/** The page of the RelativeTime. */
const element: DocsElementType = {
    demo: {
        file: "RelativeTimeDefaultDemo.tsx",
        wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
    },
    examples: [
        {
            title: "Kept up to date",
            file: "RelativeTimeLiveDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "Lengths",
            file: "RelativeTimeStylesDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "Languages",
            file: "RelativeTimeLanguageDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "In a table",
            file: "RelativeTimeTableDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
    ],
    modules: [],
    api: ["RelativeTime"],
    changelog: [
        { version: "v1.2.0", description: "Added the Relative Time element." },
    ],
};

export default element;
