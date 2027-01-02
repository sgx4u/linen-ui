import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the PromptInput. */
const element: DocsElementType = {
    demo: {
        file: "PromptInputDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Suggestions",
            file: "PromptInputSuggestionsDemo.tsx",
        },
        {
            title: "With files",
            file: "PromptInputFilesDemo.tsx",
        },
        {
            title: "Tools",
            file: "PromptInputToolsDemo.tsx",
        },
        {
            title: "Model settings",
            file: "PromptInputModelDemo.tsx",
        },
        {
            title: "Stop a reply",
            file: "PromptInputStopDemo.tsx",
        },
        {
            title: "Sending and errors",
            file: "PromptInputErrorDemo.tsx",
        },
        {
            title: "On one line",
            file: "PromptInputOneLineDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Prompt Input Module",
            file: "PromptInputModuleDemo.tsx",
        },
    ],
    api: [
        "PromptInput",
        "PromptInputFiles",
        "PromptInputText",
        "PromptInputActions",
        "PromptInputAttach",
        "PromptInputSend",
        "PromptInputModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Prompt Input module.",
        },
    ],
};

export default element;
