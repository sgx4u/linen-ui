import type { JSX } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Image } from "@/components/ui/image";

import { Cursor, Live, nature, Plane, Scene } from "../frame";

const TOPICS = ["Colors", "Dark mode", "Spacing"];

function Page(): JSX.Element {
    return (
        <div className="flex items-start justify-center gap-2 pbs-3">
            <span className="pbs-1 text-muted-foreground">Written by</span>
            <HoverCard openDelay={0}>
                <HoverCardTrigger>
                    <a
                        href="#author"
                        className="flex items-center gap-2 rounded-full bg-muted-accent py-1 ps-1 pe-3 font-medium"
                    >
                        <Avatar size="xs">
                            <AvatarImage src={nature(77)} alt="" />
                            <AvatarFallback>Theme Designer</AvatarFallback>
                        </Avatar>
                        Theme Designer
                    </a>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 p-2">
                    <Image
                        src={nature(72)}
                        alt=""
                        loading="eager"
                        className="h-24 w-full rounded-lg"
                    />
                    <div className="space-y-2 px-3 pbe-2 text-sm">
                        <Avatar
                            size="xl"
                            className="relative -mbs-8 ring-4 ring-background"
                        >
                            <AvatarImage src={nature(77)} alt="" />
                            <AvatarFallback>Theme Designer</AvatarFallback>
                        </Avatar>
                        <p className="text-base leading-6 font-semibold">
                            Theme Designer
                        </p>
                        <p className="text-muted-foreground">
                            Writes about color in light and dark pages.
                        </p>
                        <div className="flex gap-1.5">
                            {TOPICS.map((topic) => (
                                <Badge
                                    key={topic}
                                    size="sm"
                                    variant="primary-light"
                                >
                                    {topic}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </HoverCardContent>
            </HoverCard>
        </div>
    );
}

export const live = { page: Page };

export const actions = [
    { type: "hover", target: "a", live: "page" },
    { type: "wait", value: "500" },
] as const;

export default function HoverCardScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={2} pattern="rings">
            <Plane x={600} y={345} scale={1.95}>
                <Live name="page" width={440} height={340} />
            </Plane>
            <Cursor x={836} y={72} />
        </Scene>
    );
}
