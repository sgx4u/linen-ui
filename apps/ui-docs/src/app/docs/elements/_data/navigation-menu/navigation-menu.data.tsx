import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the NavigationMenu. */
const element: DocsElementType = {
    demo: {
        file: "NavigationMenuDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Preview on hover",
            file: "NavigationMenuPreviewDemo.tsx",
        },
        {
            title: "Cards",
            file: "NavigationMenuCardsDemo.tsx",
        },
        {
            title: "Full width with a backdrop",
            file: "NavigationMenuScreenDemo.tsx",
        },
        {
            title: "With icons",
            file: "NavigationMenuIconsDemo.tsx",
        },
        {
            title: "Vertical",
            file: "NavigationMenuVerticalDemo.tsx",
        },
        {
            title: "Framework link",
            file: "NavigationMenuFrameworkLinkDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Navigation Menu Module",
            file: "NavigationMenuModuleDemo.tsx",
        },
    ],
    api: [
        "NavigationMenu",
        "NavigationMenuList",
        "NavigationMenuItem",
        "NavigationMenuTrigger",
        "NavigationMenuContent",
        "NavigationMenuLink",
        "NavigationMenuColumns",
        "NavigationMenuGroup",
        "NavigationMenuIcon",
        "NavigationMenuTitle",
        "NavigationMenuDescription",
        "NavigationMenuCard",
        "NavigationMenuCardMedia",
        "NavigationMenuFooter",
        "NavigationMenuPreviews",
        "NavigationMenuPreview",
        "NavigationMenuModule",
        "NavigationMenuItemModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Navigation Menu element.",
        },
    ],
};

export default element;
