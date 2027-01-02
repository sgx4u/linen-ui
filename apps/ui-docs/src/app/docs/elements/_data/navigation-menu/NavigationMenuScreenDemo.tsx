import type { JSX } from "react";
import {
    ArrowRightIcon,
    BlocksIcon,
    BugIcon,
    LanguagesIcon,
    LayoutGridIcon,
    MoonIcon,
    PaletteIcon,
    PencilLineIcon,
    RocketIcon,
    SettingsIcon,
    SparklesIcon,
    SwatchBookIcon,
    TerminalIcon,
    GitPullRequestIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Background } from "@/components/ui/background";
import { Image } from "@/components/ui/image";
import {
    NavigationMenu,
    NavigationMenuCard,
    NavigationMenuCardMedia,
    NavigationMenuColumns,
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

const main = [
    {
        title: "Components",
        text: "The pieces of a page",
        href: "/docs/components",
        icon: LayoutGridIcon,
        color: "border-tone-2-light bg-tone-2-accent text-tone-2-dark",
    },
    {
        title: "Modules",
        text: "Whole parts, ready to drop in",
        href: "/docs/elements/agent",
        icon: BlocksIcon,
        color: "border-tone-10-light bg-tone-10-accent text-tone-10-dark",
    },
    {
        title: "Effects",
        text: "Movement for text and boxes",
        href: "/docs/elements/button",
        icon: SparklesIcon,
        color: "border-tone-7-light bg-tone-7-accent text-tone-7-dark",
    },
    {
        title: "Theme",
        text: "Every color in one file",
        href: "/docs/styling",
        icon: PaletteIcon,
        color: "border-tone-4-light bg-tone-4-accent text-tone-4-dark",
    },
];

const groups = [
    {
        title: "Forms",
        links: ["Input", "Select", "Checkbox", "Switch", "Calendar"],
    },
    {
        title: "Overlays",
        links: ["Dialog", "Drawer", "Popover", "Tooltip", "Toast"],
    },
    {
        title: "Navigation",
        links: ["Menubar", "Sidebar", "Tabs", "Breadcrumb", "Pagination"],
    },
];

const guides = [
    {
        title: "Set up",
        color: "border-tone-2-light bg-tone-2-accent text-tone-2-dark",
        links: [
            {
                title: "Installation",
                text: "Add it to your app",
                href: "/docs/installation",
                icon: RocketIcon,
            },
            {
                title: "Commands",
                text: "Add and update",
                href: "/docs/commands",
                icon: TerminalIcon,
            },
            {
                title: "Configuration",
                text: "Where the files go",
                href: "/docs/configuration",
                icon: SettingsIcon,
            },
        ],
    },
    {
        title: "Style",
        color: "border-tone-10-light bg-tone-10-accent text-tone-10-dark",
        links: [
            {
                title: "Dark mode",
                text: "One class for both",
                href: "/docs/dark-mode",
                icon: MoonIcon,
            },
            {
                title: "Your colors",
                text: "Change the theme",
                href: "/docs/styling#modification",
                icon: SwatchBookIcon,
            },
            {
                title: "Right to left",
                text: "For Arabic",
                href: "/docs/right-to-left",
                icon: LanguagesIcon,
            },
        ],
    },
    {
        title: "Contribute",
        color: "border-tone-4-light bg-tone-4-accent text-tone-4-dark",
        links: [
            {
                title: "Report a bug",
                text: "Tell us what broke",
                href: "/docs/contributing#bug-report",
                icon: BugIcon,
            },
            {
                title: "Fix the docs",
                text: "Even one word",
                href: "/docs/contributing",
                icon: PencilLineIcon,
            },
            {
                title: "Send a change",
                text: "Open a pull request",
                href: "/docs/contributing#contributing",
                icon: GitPullRequestIcon,
            },
        ],
    },
];

export function NavigationMenuScreenDemo(): JSX.Element {
    return (
        <NavigationMenu
            label="Library"
            backdrop
            className="flex w-full justify-center border-y bg-background p-1"
        >
            <NavigationMenuList>
                <NavigationMenuItem>
                    <NavigationMenuTrigger>Library</NavigationMenuTrigger>
                    <NavigationMenuContent width="screen">
                        <NavigationMenuColumns className="mx-auto max-w-6xl grid-cols-3 gap-x-1 gap-y-3 py-2 tablet:grid-flow-row tablet:gap-6 tablet:py-4 laptop:grid-cols-[1.7fr_1fr_1fr_1fr_1.7fr]">
                            <NavigationMenuGroup
                                title="Explore"
                                className="col-span-3 laptop:col-span-1 max-tablet:[&>ul]:grid-cols-2"
                            >
                                {main.map(
                                    ({
                                        title,
                                        text,
                                        href,
                                        icon: Icon,
                                        color,
                                    }) => (
                                        <NavigationMenuLink
                                            key={title}
                                            href={href}
                                        >
                                            <NavigationMenuIcon
                                                className={cn(
                                                    "max-tablet:size-7 max-tablet:[&_svg]:size-3.5",
                                                    color,
                                                )}
                                            >
                                                <Icon />
                                            </NavigationMenuIcon>
                                            <NavigationMenuTitle className="max-tablet:row-span-2">
                                                {title}
                                            </NavigationMenuTitle>
                                            <NavigationMenuDescription className="hidden tablet:block">
                                                {text}
                                            </NavigationMenuDescription>
                                        </NavigationMenuLink>
                                    ),
                                )}
                            </NavigationMenuGroup>
                            {groups.map(({ title, links }) => (
                                <NavigationMenuGroup key={title} title={title}>
                                    {links.map((link) => (
                                        <NavigationMenuLink
                                            key={link}
                                            href={`/docs/elements/${link.toLowerCase()}`}
                                        >
                                            {link}
                                        </NavigationMenuLink>
                                    ))}
                                </NavigationMenuGroup>
                            ))}
                            <NavigationMenuCard
                                href="/docs#ai-agents"
                                className="group/card hidden laptop:flex"
                            >
                                <NavigationMenuCardMedia>
                                    <Image
                                        src={`${URLS.IMAGE_URLS.NATURE}/80.webp`}
                                        alt=""
                                        className="absolute inset-0 size-full transition-transform duration-slow group-hover/card:scale-105 motion-reduce:transition-none"
                                    />
                                </NavigationMenuCardMedia>
                                <NavigationMenuTitle>
                                    Made for agents too
                                    <ArrowRightIcon
                                        className="size-4 rtl:rotate-180"
                                        aria-hidden="true"
                                    />
                                </NavigationMenuTitle>
                                <NavigationMenuDescription>
                                    An agent builds a page from the same
                                    components.
                                </NavigationMenuDescription>
                            </NavigationMenuCard>
                        </NavigationMenuColumns>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
                    <NavigationMenuContent width="screen">
                        <NavigationMenuColumns className="mx-auto max-w-6xl grid-cols-2 gap-x-2 gap-y-3 py-2 tablet:grid-flow-row tablet:grid-cols-3 tablet:gap-6 tablet:py-4 laptop:grid-cols-[1fr_1fr_1fr_1.4fr]">
                            {guides.map(({ title, color, links }) => (
                                <NavigationMenuGroup key={title} title={title}>
                                    {links.map((link) => (
                                        <NavigationMenuLink
                                            key={link.title}
                                            href={link.href}
                                        >
                                            <NavigationMenuIcon
                                                className={cn(
                                                    "max-tablet:size-7 max-tablet:[&_svg]:size-3.5",
                                                    color,
                                                )}
                                            >
                                                <link.icon />
                                            </NavigationMenuIcon>
                                            <NavigationMenuTitle className="max-tablet:row-span-2">
                                                {link.title}
                                            </NavigationMenuTitle>
                                            <NavigationMenuDescription className="hidden tablet:block">
                                                {link.text}
                                            </NavigationMenuDescription>
                                        </NavigationMenuLink>
                                    ))}
                                </NavigationMenuGroup>
                            ))}
                            <NavigationMenuCard
                                href="/docs/installation"
                                className="hidden laptop:flex"
                            >
                                <NavigationMenuCardMedia className="flex items-center justify-center p-4">
                                    <Background
                                        variant="bg-gradient"
                                        texture="grain"
                                        colors={[
                                            "bg-tone-1",
                                            "bg-tone-2",
                                            "bg-tone-10-light",
                                            "bg-tone-4-light",
                                        ]}
                                        className="absolute inset-0 min-h-0"
                                    />
                                    <code className="relative rounded-md bg-dark px-3 py-2 font-mono text-xs text-light shadow-lg">
                                        npx linen-ui init
                                    </code>
                                </NavigationMenuCardMedia>
                                <NavigationMenuTitle>
                                    One command to start
                                </NavigationMenuTitle>
                                <NavigationMenuDescription>
                                    It adds the theme and the settings.
                                </NavigationMenuDescription>
                            </NavigationMenuCard>
                        </NavigationMenuColumns>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    );
}
