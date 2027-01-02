import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Command. */
const element: DocsElementType = {
    demo: { file: "CommandDefaultDemo.tsx" },
    examples: [
        {
            title: "In a dialog",
            file: "CommandDialogDemo.tsx",
        },
        {
            title: "In a popover",
            file: "CommandPopoverDemo.tsx",
        },
        {
            title: "With pages",
            file: "CommandPagesDemo.tsx",
        },
        {
            title: "With pictures",
            file: "CommandPictureDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Command Module",
            file: "CommandModuleDemo.tsx",
        },
        {
            title: "Command Dialog Module",
            file: "CommandDialogModuleDemo.tsx",
        },
    ],
    api: [
        "Command",
        "CommandInput",
        "CommandList",
        "CommandEmpty",
        "CommandItem",
        "CommandGroup",
        "CommandGroupLabel",
        "CommandSeparator",
        "CommandModule",
        "CommandDialogModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Command element.",
        },
    ],
};

export default element;
