import type { JSX } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import {
    NavigationMenu,
    NavigationMenuCard,
    NavigationMenuCardMedia,
    NavigationMenuColumns,
    NavigationMenuContent,
    NavigationMenuDescription,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTitle,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

type CardType = {
    readonly title: string;
    readonly text: string;
    readonly href: string;
    readonly image: string;
    readonly badge?: string;
};

const menus: readonly {
    readonly label: string;
    readonly cards: readonly [CardType, ...CardType[]];
}[] = [
    {
        label: "Elements",
        cards: [
            {
                title: "Calendar",
                text: "Pick a day or a range, with the mouse or the keys.",
                href: "/docs/elements/calendar",
                image: `${URLS.IMAGE_URLS.NATURE}/16.webp`,
            },
            {
                title: "Accordion",
                text: "Answers that open in place.",
                href: "/docs/elements/accordion",
                image: `${URLS.IMAGE_URLS.NATURE}/78.webp`,
            },
            {
                title: "Card",
                text: "One thing in a box of its own.",
                href: "/docs/elements/card",
                image: `${URLS.IMAGE_URLS.NATURE}/71.webp`,
            },
            {
                title: "Code Block",
                text: "Colored code to copy.",
                href: "/docs/elements/code-block",
                image: `${URLS.IMAGE_URLS.NATURE}/63.webp`,
            },
            {
                title: "Table",
                text: "Rows and columns that scroll.",
                href: "/docs/elements/table",
                image: `${URLS.IMAGE_URLS.NATURE}/14.webp`,
            },
        ],
    },
    {
        label: "Modules",
        cards: [
            {
                title: "Chat",
                text: "A whole talk with an agent, its tools and its sources.",
                href: "/docs/elements/chat",
                image: `${URLS.IMAGE_URLS.NATURE}/86.webp`,
                badge: "New",
            },
            {
                title: "File Tree",
                text: "The files a change touched.",
                href: "/docs/elements/file-tree",
                image: `${URLS.IMAGE_URLS.NATURE}/60.webp`,
            },
            {
                title: "Questionnaire",
                text: "One question at a time.",
                href: "/docs/elements/questionnaire",
                image: `${URLS.IMAGE_URLS.NATURE}/91.webp`,
            },
        ],
    },
];

/** A row with a small picture on a phone, and a card on a wider screen. */
const cardClassName = "group/card grid grid-cols-[5rem_1fr] pb-0 max-tablet:*:data-[slot=navigation-menu-title]:pbs-2 tablet:flex tablet:pb-3";

function PictureCard({
    title,
    text,
    href,
    image,
    badge,
    isLarge = false,
}: CardType & { readonly isLarge?: boolean }): JSX.Element {
    return (
        <NavigationMenuCard
            href={href}
            className={
                isLarge
                    ? `${cardClassName} tablet:row-span-2 tablet:w-56`
                    : `${cardClassName} tablet:w-48`
            }
        >
            <NavigationMenuCardMedia
                className={cn(
                    "row-span-2 min-h-14",
                    isLarge ? "tablet:min-h-28" : "tablet:min-h-24",
                )}
            >
                <Image
                    src={image}
                    alt=""
                    className="absolute inset-0 size-full transition-transform duration-slow group-hover/card:scale-105 motion-reduce:transition-none"
                />
                {badge !== undefined && (
                    <Badge
                        variant="secondary"
                        size="xs"
                        className="absolute start-2 top-2"
                    >
                        {badge}
                    </Badge>
                )}
            </NavigationMenuCardMedia>
            <NavigationMenuTitle className="justify-between">
                {title}
                <ArrowUpRightIcon
                    className="size-4 opacity-0 transition-opacity duration-fast group-hover/card:opacity-100 motion-reduce:transition-none rtl:-scale-x-100"
                    aria-hidden="true"
                />
            </NavigationMenuTitle>
            <NavigationMenuDescription>{text}</NavigationMenuDescription>
        </NavigationMenuCard>
    );
}

export function NavigationMenuCardsDemo(): JSX.Element {
    return (
        <NavigationMenu label="Gallery">
            <NavigationMenuList>
                {menus.map(({ label, cards }) => (
                    <NavigationMenuItem key={label}>
                        <NavigationMenuTrigger>{label}</NavigationMenuTrigger>
                        <NavigationMenuContent align="center">
                            <NavigationMenuColumns className="w-80 max-w-full tablet:w-auto tablet:auto-cols-auto tablet:grid-rows-2">
                                {cards.map((card, index) => (
                                    <PictureCard
                                        key={card.title}
                                        {...card}
                                        isLarge={index === 0}
                                    />
                                ))}
                            </NavigationMenuColumns>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                ))}
                <NavigationMenuItem>
                    <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    );
}
