import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the DropdownMenu. */
const element: DocsElementType = {
    demo: {
        file: "DropdownMenuDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Actions of a card",
            file: "DropdownMenuCardsDemo.tsx",
        },
        {
            title: "With descriptions",
            file: "DropdownMenuDescriptionsDemo.tsx",
        },
        {
            title: "Checkboxes and radios",
            file: "DropdownMenuChoicesDemo.tsx",
        },
        {
            title: "Scroll hint",
            file: "DropdownMenuScrollHintDemo.tsx",
        },
        {
            title: "Effects",
            file: "DropdownMenuEffectsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Dropdown Menu Module",
            file: "DropdownMenuModuleDemo.tsx",
        },
    ],
    api: [
        "DropdownMenu",
        "DropdownMenuItem",
        "DropdownMenuTrigger",
        "DropdownMenuContent",
        "DropdownMenuGroup",
        "DropdownMenuLabel",
        "DropdownMenuSeparator",
        "DropdownMenuShortcut",
        "DropdownMenuSub",
        "DropdownMenuCheckboxItem",
        "DropdownMenuRadioGroup",
        "DropdownMenuRadioItem",
        "DropdownMenuModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Dropdown Menu element.",
        },
    ],
};

export default element;
