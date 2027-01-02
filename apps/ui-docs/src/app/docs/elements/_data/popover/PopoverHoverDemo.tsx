import type { JSX } from "react";
import { GlobeIcon, ScaleIcon, TagIcon } from "lucide-react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Background } from "@/components/ui/background";
import { Button } from "@/components/ui/button";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";

const FACTS = [
    { icon: GlobeIcon, text: "linen-ui.com" },
    { icon: TagIcon, text: "v1.0.0" },
    { icon: ScaleIcon, text: "MIT" },
];

/** A layer that opens on hover is a HoverCard, not a Popover. */
export function PopoverHoverDemo(): JSX.Element {
    return (
        <HoverCard openDelay={100}>
            <HoverCardTrigger>
                <Button asChild variant="outline">
                    <a href={URLS.LINEN_UI_GITHUB}>linen-ui</a>
                </Button>
            </HoverCardTrigger>
            <HoverCardContent className="w-80 overflow-hidden p-0 text-sm">
                <Background
                    variant="bg-gradient"
                    texture="grain"
                    colors={[
                        "bg-tone-7",
                        "bg-tone-8",
                        "bg-tone-10",
                        "bg-tone-2",
                    ]}
                    className="h-16 min-h-0"
                />
                <div className="p-4 pbs-0">
                    <div className="-mbs-6 flex items-end justify-between">
                        <AvatarModule
                            name="Linen UI"
                            src={IMAGES.LOGO}
                            size="xl"
                            aria-hidden="true"
                            className="bg-dark ring-4 ring-background"
                        />
                        <Button asChild size="sm">
                            <a href={URLS.LINEN_UI_GITHUB}>View on GitHub</a>
                        </Button>
                    </div>
                    <p className="mbs-3 text-base font-semibold">Linen UI</p>
                    <p className="text-muted-foreground">
                        A UI library for people and AI agents. The code is
                        copied into your app.
                    </p>
                    <ul className="mbs-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {FACTS.map(({ icon: Icon, text }) => (
                            <li
                                key={text}
                                className="flex items-center gap-1.5"
                            >
                                <Icon className="size-3.5" aria-hidden="true" />
                                {text}
                            </li>
                        ))}
                    </ul>
                </div>
            </HoverCardContent>
        </HoverCard>
    );
}
