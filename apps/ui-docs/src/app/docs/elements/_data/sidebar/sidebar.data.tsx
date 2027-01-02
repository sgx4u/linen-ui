import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Sidebar. */
const element: DocsElementType = {
    demo: {
        file: "SidebarDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Collapse to icons",
            file: "SidebarIconsDemo.tsx",
        },
        {
            title: "Variants",
            file: "SidebarVariantsDemo.tsx",
        },
        {
            title: "Submenus",
            file: "SidebarSubmenusDemo.tsx",
        },
        {
            title: "End side",
            file: "SidebarEndDemo.tsx",
        },
        {
            title: "Loading",
            file: "SidebarLoadingDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Sidebar Module",
            file: "SidebarModuleDemo.tsx",
        },
    ],
    api: [
        "SidebarProvider",
        "Sidebar",
        "SidebarHeader",
        "SidebarContent",
        "SidebarFooter",
        "SidebarGroup",
        "SidebarGroupLabel",
        "SidebarGroupAction",
        "SidebarMenu",
        "SidebarMenuItem",
        "SidebarMenuButton",
        "SidebarMenuAction",
        "SidebarMenuBadge",
        "SidebarMenuSub",
        "SidebarMenuSubItem",
        "SidebarMenuSubButton",
        "SidebarMenuSkeleton",
        "SidebarRail",
        "SidebarTrigger",
        "SidebarInset",
        "SidebarModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Sidebar module.",
        },
    ],
};

export default element;
