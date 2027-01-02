import type { JSX } from "react";
import {
    BotIcon,
    CalendarDaysIcon,
    ChartColumnIcon,
    FolderTreeIcon,
    MessagesSquareIcon,
    MousePointerClickIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import {
    NavigationMenuCard,
    NavigationMenuCardMedia,
    NavigationMenuDescription,
    NavigationMenuLink,
    NavigationMenuTitle,
} from "@/components/ui/navigation-menu";
import { NavigationMenuModule } from "@/components/ui/navigation-menu-module";

export function NavigationMenuModuleDemo(): JSX.Element {
    return (
        <NavigationMenuModule
            label="Main"
            items={[
                {
                    label: "Library",
                    groups: [
                        {
                            title: "Elements",
                            links: [
                                {
                                    label: "Button",
                                    href: "/docs/elements/button",
                                    description: "Actions of every kind",
                                    icon: (
                                        <MousePointerClickIcon className="text-tone-2-dark" />
                                    ),
                                },
                                {
                                    label: "Calendar",
                                    href: "/docs/elements/calendar",
                                    description: "Pick a day or a range",
                                    icon: (
                                        <CalendarDaysIcon className="text-tone-7-dark" />
                                    ),
                                },
                                {
                                    label: "Chart",
                                    href: "/docs/elements/chart",
                                    description: "Numbers you can see",
                                    icon: (
                                        <ChartColumnIcon className="text-tone-4-dark" />
                                    ),
                                },
                            ],
                        },
                        {
                            title: "Modules",
                            links: [
                                {
                                    label: "Agent",
                                    href: "/docs/elements/agent",
                                    description: "What an agent does",
                                    icon: (
                                        <BotIcon className="text-tone-10-dark" />
                                    ),
                                },
                                {
                                    label: "Chat",
                                    href: "/docs/elements/chat",
                                    description: "Messages and tools",
                                    icon: (
                                        <MessagesSquareIcon className="text-tone-1-dark" />
                                    ),
                                },
                                {
                                    label: "File Tree",
                                    href: "/docs/elements/file-tree",
                                    description: "Folders and their files",
                                    icon: (
                                        <FolderTreeIcon className="text-tone-8-dark" />
                                    ),
                                },
                            ],
                        },
                    ],
                    content: (
                        <NavigationMenuCard
                            href="/docs/elements/chat"
                            className="hidden tablet:flex"
                        >
                            <NavigationMenuCardMedia>
                                <Image
                                    src={`${URLS.IMAGE_URLS.NATURE}/150.webp`}
                                    alt=""
                                    className="absolute inset-0 size-full"
                                />
                            </NavigationMenuCardMedia>
                            <NavigationMenuTitle>Chat</NavigationMenuTitle>
                            <NavigationMenuDescription>
                                A whole talk with an agent.
                            </NavigationMenuDescription>
                        </NavigationMenuCard>
                    ),
                    footer: (
                        <NavigationMenuLink
                            href="/docs/components"
                            className="font-medium"
                        >
                            See all the components
                        </NavigationMenuLink>
                    ),
                },
                {
                    label: "Guides",
                    groups: [
                        {
                            title: "Set up",
                            links: [
                                {
                                    label: "Installation",
                                    href: "/docs/installation",
                                },
                                { label: "Commands", href: "/docs/commands" },
                                {
                                    label: "Configuration",
                                    href: "/docs/configuration",
                                },
                            ],
                        },
                        {
                            title: "Style",
                            links: [
                                {
                                    label: "Theme colors",
                                    href: "/docs/styling#modification",
                                },
                                {
                                    label: "Dark mode",
                                    href: "/docs/dark-mode",
                                },
                                {
                                    label: "Right to left",
                                    href: "/docs/right-to-left",
                                },
                            ],
                        },
                    ],
                },
                { label: "Docs", href: "/docs" },
            ]}
        />
    );
}
