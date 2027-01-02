import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Drawer. */
const element: DocsElementType = {
    demo: { file: "DrawerDefaultDemo.tsx" },
    examples: [
        {
            title: "Sides",
            file: "DrawerSidesDemo.tsx",
        },
        {
            title: "Snap points",
            file: "DrawerSnapPointsDemo.tsx",
        },
        {
            title: "Nested",
            file: "DrawerNestedDemo.tsx",
        },
        {
            title: "Not modal",
            file: "DrawerNotModalDemo.tsx",
        },
        {
            title: "Scrollable content",
            file: "DrawerScrollableDemo.tsx",
        },
        {
            title: "Responsive",
            file: "DrawerResponsiveDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Drawer Module",
            file: "DrawerModuleDemo.tsx",
        },
    ],
    api: [
        "Drawer",
        "DrawerContent",
        "DrawerHeader",
        "DrawerBody",
        "DrawerFooter",
        "DrawerModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Drawer element.",
        },
    ],
};

export default element;
