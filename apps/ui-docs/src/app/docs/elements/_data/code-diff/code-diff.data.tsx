import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Code Diff. */
const element: DocsElementType = {
    demo: {
        file: "CodeDiffDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Side by side",
            file: "CodeDiffViewsDemo.tsx",
        },
        {
            title: "Accept or reject a change",
            file: "CodeDiffReviewDemo.tsx",
        },
        {
            title: "From a patch",
            file: "CodeDiffPatchDemo.tsx",
        },
        {
            title: "Themes",
            file: "CodeDiffThemesDemo.tsx",
        },
    ],
    modules: [],
    api: ["CodeDiff"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Code Diff element.",
        },
    ],
};

export default element;
