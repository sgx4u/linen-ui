import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the CodeBlock. */
const element: DocsElementType = {
    demo: {
        file: "CodeBlockDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Themes",
            file: "CodeBlockThemesDemo.tsx",
        },
        {
            title: "A theme for each mode",
            file: "CodeBlockModesDemo.tsx",
        },
        {
            title: "Another font",
            file: "CodeBlockFontDemo.tsx",
        },
        {
            title: "Line numbers and marked lines",
            file: "CodeBlockLinesDemo.tsx",
        },
        {
            title: "Languages",
            file: "CodeBlockLanguagesDemo.tsx",
        },
        {
            title: "Long code",
            file: "CodeBlockLongDemo.tsx",
        },
        {
            title: "Buttons",
            file: "CodeBlockControlsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Code Block Module",
            file: "CodeBlockModuleDemo.tsx",
        },
    ],
    api: ["CodeBlock", "CodeBlockArea", "CodeBlockControls", "CodeBlockModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the CodeBlock element.",
        },
    ],
};

export default element;
