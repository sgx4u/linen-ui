import type { JSX } from "react";
import {
    ArrowRightIcon,
    CircleHelpIcon,
    FileCode2Icon,
    FolderTreeIcon,
    MessagesSquareIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import {
    NavigationMenu,
    NavigationMenuColumns,
    NavigationMenuContent,
    NavigationMenuDescription,
    NavigationMenuFooter,
    NavigationMenuGroup,
    NavigationMenuIcon,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuPreview,
    NavigationMenuPreviews,
    NavigationMenuTitle,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const blocks = [
    {
        value: "chat",
        title: "Chat",
        text: "Messages, tools and sources",
        icon: MessagesSquareIcon,
        color: "border-tone-2-light bg-tone-2-accent text-tone-2-dark",
        use: "Talk with a model in your app.",
        image: `${URLS.IMAGE_URLS.NATURE}/89.webp`,
    },
    {
        value: "questionnaire",
        title: "Questionnaire",
        text: "One question at a time",
        icon: CircleHelpIcon,
        color: "border-tone-10-light bg-tone-10-accent text-tone-10-dark",
        use: "Let the agent ask before it starts.",
        image: `${URLS.IMAGE_URLS.NATURE}/110.webp`,
    },
    {
        value: "file-tree",
        title: "File Tree",
        text: "Folders and what changed",
        icon: FolderTreeIcon,
        color: "border-tone-4-light bg-tone-4-accent text-tone-4-dark",
        use: "Show the files a change touched.",
        image: `${URLS.IMAGE_URLS.NATURE}/52.webp`,
    },
    {
        value: "code-block",
        title: "Code Block",
        text: "Colored code to copy",
        icon: FileCode2Icon,
        color: "border-tone-7-light bg-tone-7-accent text-tone-7-dark",
        use: "Read and copy what was written.",
        image: `${URLS.IMAGE_URLS.NATURE}/123.webp`,
    },
];

export function NavigationMenuPreviewDemo(): JSX.Element {
    return (
        <NavigationMenu label="AI tools">
            <NavigationMenuList>
                <NavigationMenuItem>
                    <NavigationMenuTrigger>AI tools</NavigationMenuTrigger>
                    <NavigationMenuContent>
                        <NavigationMenuColumns className="w-160 max-w-full tablet:grid-flow-row tablet:grid-cols-[1fr_1.25fr]">
                            <NavigationMenuGroup title="For your agent">
                                {blocks.map(
                                    ({
                                        value,
                                        title,
                                        text,
                                        icon: Icon,
                                        color,
                                    }) => (
                                        <NavigationMenuLink
                                            key={value}
                                            href={`/docs/elements/${value}`}
                                            preview={value}
                                        >
                                            <NavigationMenuIcon
                                                className={color}
                                            >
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
                            <NavigationMenuPreviews defaultValue="chat">
                                {blocks.map(({ value, use, image }) => (
                                    <NavigationMenuPreview
                                        key={value}
                                        value={value}
                                        className="relative"
                                    >
                                        <Image
                                            src={image}
                                            alt=""
                                            className="h-64 w-full"
                                        />
                                        <p className="absolute inset-x-2 bottom-2 rounded-[calc(var(--radius-md)/2)] bg-background px-3 py-2 text-sm font-medium shadow-sm">
                                            {use}
                                        </p>
                                    </NavigationMenuPreview>
                                ))}
                            </NavigationMenuPreviews>
                        </NavigationMenuColumns>
                        <NavigationMenuFooter>
                            <NavigationMenuLink
                                href="/docs#ai-agents"
                                className="flex flex-1 items-center justify-between font-medium"
                            >
                                See how an agent builds a page
                                <ArrowRightIcon
                                    className="size-4 rtl:rotate-180"
                                    aria-hidden="true"
                                />
                            </NavigationMenuLink>
                        </NavigationMenuFooter>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuLink href="/docs/releases">
                        Releases
                    </NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    );
}
