import type { JSX } from "react";
import Link from "next/link";

import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuDescription,
    NavigationMenuGroup,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTitle,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const elements = [
    {
        href: "/docs/elements/menubar",
        title: "Menubar",
        text: "Menus as in a desktop app.",
    },
    {
        href: "/docs/elements/dropdown-menu",
        title: "Dropdown Menu",
        text: "Actions behind a button.",
    },
    {
        href: "/docs/elements/context-menu",
        title: "Context Menu",
        text: "Actions behind a right click.",
    },
    {
        href: "/docs/elements/sidebar",
        title: "Sidebar",
        text: "Pages at the side of an app.",
    },
];

export function NavigationMenuFrameworkLinkDemo(): JSX.Element {
    return (
        <NavigationMenu label="Website">
            <NavigationMenuList>
                <NavigationMenuItem>
                    <NavigationMenuLink asChild active>
                        <Link href="/docs/elements/navigation-menu">
                            Navigation
                        </Link>
                    </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuTrigger>More</NavigationMenuTrigger>
                    <NavigationMenuContent>
                        <NavigationMenuGroup
                            columns="2"
                            className="w-120 max-w-full"
                        >
                            {elements.map(({ href, title, text }) => (
                                <NavigationMenuLink key={href} asChild>
                                    <Link href={href}>
                                        <NavigationMenuTitle>
                                            {title}
                                        </NavigationMenuTitle>
                                        <NavigationMenuDescription>
                                            {text}
                                        </NavigationMenuDescription>
                                    </Link>
                                </NavigationMenuLink>
                            ))}
                        </NavigationMenuGroup>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                        <Link href="/docs">Docs</Link>
                    </NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    );
}
