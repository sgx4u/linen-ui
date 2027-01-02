import type { JSX } from "react";
import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const COVER = `${URLS.IMAGE_URLS.NATURE}/72.webp`;
const PICTURE = `${URLS.IMAGE_URLS.NATURE}/77.webp`;
const TOPICS = ["Colors", "Dark mode", "Spacing"];

export function HoverCardAuthorDemo(): JSX.Element {
    return (
        <article className="w-full max-w-md space-y-3">
            <div>
                <p className="text-lg leading-6 font-semibold">
                    Colors that work at night
                </p>
                <p className="text-muted-foreground">
                    Dark mode is more than black behind white text. Start with a
                    soft gray, and use your strong color only where people act.
                </p>
            </div>
            <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Written by</span>
                <HoverCard>
                    <HoverCardTrigger>
                        <Link
                            href="/docs/contributing"
                            className="flex items-center gap-1.5 rounded-full bg-muted-accent py-1 ps-1 pe-3 font-medium hover:bg-muted-light"
                        >
                            <Avatar size="xs">
                                <AvatarImage src={PICTURE} alt="" />
                                <AvatarFallback>Theme Designer</AvatarFallback>
                            </Avatar>
                            Theme Designer
                        </Link>
                    </HoverCardTrigger>
                    <HoverCardContent className="p-2">
                        <Image
                            src={COVER}
                            alt=""
                            className="h-24 w-full rounded-md object-cover"
                        />
                        <div className="space-y-3 px-2 pbe-2 text-sm">
                            <Avatar
                                size="xl"
                                className="relative -mbs-8 ring-4 ring-background"
                            >
                                <AvatarImage src={PICTURE} alt="" />
                                <AvatarFallback>Theme Designer</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-base font-semibold">
                                    Theme Designer
                                </p>
                                <p className="text-muted-foreground">
                                    Writes about color, and how one theme can
                                    serve both light and dark pages.
                                </p>
                            </div>
                            <ul
                                aria-label="Topics"
                                className="flex flex-wrap gap-1.5"
                            >
                                {TOPICS.map((topic) => (
                                    <li key={topic}>
                                        <Badge
                                            size="sm"
                                            variant="primary-light"
                                        >
                                            {topic}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </HoverCardContent>
                </HoverCard>
            </div>
        </article>
    );
}
