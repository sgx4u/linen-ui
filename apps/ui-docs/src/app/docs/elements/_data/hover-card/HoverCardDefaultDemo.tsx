"use client";

import { type JSX, useState } from "react";
import { MousePointer2Icon } from "lucide-react";
import Link from "next/link";

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const PAGES = {
    elements: {
        title: "Elements",
        text: "Buttons, cards, menus and more. Each has a page with examples you can copy.",
        href: "/docs/components",
        file: "85.webp",
    },
    command: {
        title: "Commands",
        text: "Add an element to your project, or see what changed in its files.",
        href: "/docs/commands",
        file: "113.webp",
    },
    colors: {
        title: "Styling",
        text: "The colors, corners and shadows of every element come from one file.",
        href: "/docs/styling",
        file: "2.webp",
    },
};

export function HoverCardDefaultDemo(): JSX.Element {
    const [hasOpened, setHasOpened] = useState(false);

    /** Draws a word of the text, with a card about the page it goes to. */
    const renderPage = (
        name: keyof typeof PAGES,
        isHinted = false,
    ): JSX.Element => {
        const { title, text, href, file } = PAGES[name];

        return (
            <HoverCard
                className="relative inline"
                onOpenChange={(open) => {
                    if (open) setHasOpened(true);
                }}
            >
                <HoverCardTrigger>
                    <Link
                        href={href}
                        className="font-semibold underline decoration-muted-dark decoration-2 underline-offset-4 hover:decoration-primary"
                    >
                        {name}
                    </Link>
                </HoverCardTrigger>
                {isHinted && !hasOpened && <PointerHint />}
                <HoverCardContent className="w-72 p-2 text-start">
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                        alt=""
                        className="h-32 w-full rounded-md object-cover"
                    />
                    <div className="p-2 pbs-3 text-sm">
                        <p className="font-semibold">{title}</p>
                        <p className="text-muted-foreground">{text}</p>
                    </div>
                </HoverCardContent>
            </HoverCard>
        );
    };

    return (
        <div className="max-w-xl py-6 text-center text-xl/10 text-balance mobile:text-2xl/12">
            Pick the {renderPage("elements", true)} you need, copy them with one{" "}
            {renderPage("command")}
            , and give them your own{" "}
            {renderPage("colors")}
            .
        </div>
    );
}

function PointerHint(): JSX.Element {
    return (
        <span
            aria-hidden="true"
            className="pointer-events-none absolute -end-3 -bottom-3 pointer-coarse:hidden"
        >
            <span className="absolute -top-2 -left-2 size-6 animate-ping rounded-full bg-muted-dark motion-reduce:animate-none" />
            <MousePointer2Icon
                strokeWidth={1.5}
                className="relative size-6 fill-foreground text-background"
            />
        </span>
    );
}
