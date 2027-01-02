import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import {
    NavigationMenu,
    NavigationMenuColumns,
    NavigationMenuContent,
    NavigationMenuGroup,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const sections = [
    {
        title: "Elements",
        groups: [
            {
                title: "Forms",
                links: [
                    { label: "Input", href: "/docs/elements/input" },
                    { label: "Select", href: "/docs/elements/select" },
                    { label: "Checkbox", href: "/docs/elements/checkbox" },
                    { label: "Switch", href: "/docs/elements/switch" },
                    { label: "Slider", href: "/docs/elements/slider" },
                ],
            },
            {
                title: "Overlays",
                links: [
                    { label: "Dialog", href: "/docs/elements/dialog" },
                    { label: "Drawer", href: "/docs/elements/drawer" },
                    { label: "Popover", href: "/docs/elements/popover" },
                    { label: "Tooltip", href: "/docs/elements/tooltip" },
                    { label: "Sheet", href: "/docs/elements/sheet" },
                ],
            },
        ],
    },
    {
        title: "Guides",
        groups: [
            {
                title: "Set up",
                links: [
                    { label: "Installation", href: "/docs/installation" },
                    { label: "Commands", href: "/docs/commands" },
                    { label: "Configuration", href: "/docs/configuration" },
                ],
            },
            {
                title: "Style",
                links: [
                    {
                        label: "Theme colors",
                        href: "/docs/styling#modification",
                    },
                    { label: "Dark mode", href: "/docs/dark-mode" },
                    {
                        label: "Right to left",
                        href: "/docs/right-to-left",
                    },
                ],
            },
        ],
    },
    {
        title: "Contribute",
        groups: [
            {
                title: "Help out",
                links: [
                    {
                        label: "Report a bug",
                        href: "/docs/contributing#bug-report",
                    },
                    {
                        label: "Suggest a change",
                        href: "/docs/contributing#suggestions",
                    },
                    {
                        label: "Get in touch",
                        href: "/docs/contributing#communication",
                    },
                ],
            },
            {
                title: "Plans",
                links: [
                    { label: "New features", href: "/docs/roadmap#features" },
                    { label: "Known bugs", href: "/docs/roadmap#bugs" },
                ],
            },
        ],
    },
];

const pages = [
    { label: "Releases", href: "/docs/releases" },
    { label: "Roadmap", href: "/docs/roadmap" },
    { label: "GitHub", href: URLS.LINEN_UI_GITHUB },
];

export function NavigationMenuVerticalDemo(): JSX.Element {
    return (
        <NavigationMenu
            label="Documentation"
            orientation="vertical"
            className="me-auto w-30 mobile:me-0 mobile:w-40"
        >
            <NavigationMenuList>
                {sections.map(({ title, groups }) => (
                    <NavigationMenuItem key={title}>
                        <NavigationMenuTrigger>{title}</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <NavigationMenuColumns className="tablet:w-80">
                                {groups.map((group) => (
                                    <NavigationMenuGroup
                                        key={group.title}
                                        title={group.title}
                                    >
                                        {group.links.map(({ label, href }) => (
                                            <NavigationMenuLink
                                                key={href}
                                                href={href}
                                            >
                                                {label}
                                            </NavigationMenuLink>
                                        ))}
                                    </NavigationMenuGroup>
                                ))}
                            </NavigationMenuColumns>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                ))}
                {pages.map(({ label, href }) => (
                    <NavigationMenuItem key={href}>
                        <NavigationMenuLink href={href}>
                            {label}
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                ))}
            </NavigationMenuList>
        </NavigationMenu>
    );
}
