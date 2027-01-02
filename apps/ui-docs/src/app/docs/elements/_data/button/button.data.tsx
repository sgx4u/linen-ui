import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Button. */
const element: DocsElementType = {
    demo: { file: "ButtonDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "ButtonVariantsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "ButtonSizesDemo.tsx",
        },
        {
            title: "With icons",
            file: "ButtonIconsDemo.tsx",
        },
        {
            title: "As a link",
            file: "ButtonLinkDemo.tsx",
        },
        {
            title: "In a form",
            file: "ButtonFormDemo.tsx",
        },
        {
            title: "Effects",
            file: "ButtonEffectsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Button Module",
            file: "ButtonModuleDemo.tsx",
        },
    ],
    api: ["Button", "ButtonModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Button element.",
        },
    ],
};

export default element;
