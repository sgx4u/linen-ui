import type { JSX } from "react";
import {
    BoxIcon,
    BugIcon,
    ChartColumnIcon,
    CompassIcon,
    HandshakeIcon,
    LayersIcon,
    LightbulbIcon,
    MapIcon,
    SettingsIcon,
    TagIcon,
    TerminalIcon,
    TextCursorInputIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuDescription,
    NavigationMenuGroup,
    NavigationMenuIcon,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTitle,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const kinds = [
    {
        title: "Forms",
        href: "/docs/elements/form",
        icon: TextCursorInputIcon,
        color: "text-tone-2-dark",
    },
    {
        title: "Overlays",
        href: "/docs/elements/dialog",
        icon: LayersIcon,
        color: "text-tone-10-dark",
    },
    {
        title: "Navigation",
        href: "/docs/elements/navigation-menu",
        icon: CompassIcon,
        color: "text-tone-7-dark",
    },
    {
        title: "Data",
        href: "/docs/elements/data-table",
        icon: ChartColumnIcon,
        color: "text-tone-4-dark",
    },
];

const project = [
    {
        title: "Releases",
        text: "What is new",
        href: "/docs/releases",
        icon: TagIcon,
        color: "border-tone-2-light bg-tone-2-accent text-tone-2-dark",
    },
    {
        title: "Roadmap",
        text: "What comes next",
        href: "/docs/roadmap",
        icon: MapIcon,
        color: "border-tone-7-light bg-tone-7-accent text-tone-7-dark",
    },
    {
        title: "Contributing",
        text: "How to help",
        href: "/docs/contributing",
        icon: HandshakeIcon,
        color: "border-tone-4-light bg-tone-4-accent text-tone-4-dark",
    },
    {
        title: "Commands",
        text: "Add and update",
        href: "/docs/commands",
        icon: TerminalIcon,
        color: "border-tone-10-light bg-tone-10-accent text-tone-10-dark",
    },
    {
        title: "Report a bug",
        text: "Tell us what broke",
        href: URLS.PACKAGE_URLS.GITHUB_ISSUES_BUG_REPORT,
        icon: BugIcon,
        color: "border-tone-1-light bg-tone-1-accent text-tone-1-dark",
    },
    {
        title: "Share an idea",
        text: "Ask for a component",
        href: URLS.PACKAGE_URLS.GITHUB_ISSUES_FEATURE_REQUEST,
        icon: LightbulbIcon,
        color: "border-tone-8-light bg-tone-8-accent text-tone-8-dark",
    },
];

export function NavigationMenuIconsDemo(): JSX.Element {
    return (
        <NavigationMenu label="Project">
            <NavigationMenuList>
                <NavigationMenuItem>
                    <NavigationMenuTrigger>
                        <BoxIcon className="size-4" aria-hidden="true" />
                        Components
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                        <NavigationMenuGroup className="w-48">
                            {kinds.map(({ title, href, icon: Icon, color }) => (
                                <NavigationMenuLink
                                    key={title}
                                    href={href}
                                    className="flex items-center gap-2"
                                >
                                    <Icon
                                        className={`size-4 ${color}`}
                                        aria-hidden="true"
                                    />
                                    {title}
                                </NavigationMenuLink>
                            ))}
                        </NavigationMenuGroup>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuTrigger>
                        <CompassIcon className="size-4" aria-hidden="true" />
                        Project
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                        <NavigationMenuGroup
                            columns="2"
                            className="w-120 max-w-full"
                        >
                            {project.map(
                                ({ title, text, href, icon: Icon, color }) => (
                                    <NavigationMenuLink key={title} href={href}>
                                        <NavigationMenuIcon className={color}>
                                            <Icon />
                                        </NavigationMenuIcon>
                                        <NavigationMenuTitle>
                                            {title}
                                        </NavigationMenuTitle>
                                        <NavigationMenuDescription>
                                            {text}
                                        </NavigationMenuDescription>
                                    </NavigationMenuLink>
                                ),
                            )}
                        </NavigationMenuGroup>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem className="hidden mobile:block">
                    <NavigationMenuLink href="/docs/configuration">
                        <SettingsIcon className="size-4" aria-hidden="true" />
                        Setup
                    </NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    );
}
