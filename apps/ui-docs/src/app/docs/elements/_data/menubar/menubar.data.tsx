import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Menubar. */
const element: DocsElementType = {
    demo: {
        file: "MenubarDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Checkboxes and radios",
            file: "MenubarChoicesDemo.tsx",
        },
        {
            title: "With icons",
            file: "MenubarIconsDemo.tsx",
        },
        {
            title: "In an editor",
            file: "MenubarEditorDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Menubar Module",
            file: "MenubarModuleDemo.tsx",
        },
    ],
    api: [
        "Menubar",
        "MenubarMenu",
        "MenubarTrigger",
        "MenubarContent",
        "MenubarModule",
        "MenubarMenuModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Menubar element.",
        },
    ],
};

export default element;
