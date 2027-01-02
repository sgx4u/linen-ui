import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the KeyboardShortcut. */
const element: DocsElementType = {
    demo: {
        file: "KeyboardShortcutDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants and sizes",
            file: "KeyboardShortcutVariantsDemo.tsx",
        },
        {
            title: "In a button",
            file: "KeyboardShortcutButtonsDemo.tsx",
        },
        {
            title: "In a tooltip",
            file: "KeyboardShortcutTooltipDemo.tsx",
        },
        {
            title: "While typing",
            file: "KeyboardShortcutTypingDemo.tsx",
        },
        {
            title: "Without showing the keys",
            file: "KeyboardShortcutHiddenDemo.tsx",
        },
        {
            title: "Inside a Dropdown Menu",
            file: "KeyboardShortcutInMenuDemo.tsx",
        },
        {
            title: "A list of all shortcuts",
            file: "KeyboardShortcutListDemo.tsx",
        },
    ],
    modules: [],
    api: ["KeyboardShortcut"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Keyboard Shortcut element.",
        },
    ],
};

export default element;
