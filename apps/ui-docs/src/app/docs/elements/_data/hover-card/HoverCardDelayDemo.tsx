import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";

const DELAYS = [
    { label: "At once", delay: 0, use: "For a preview people look for." },
    { label: "Default", delay: 200, use: "For a link in a short text." },
    {
        label: "Slow",
        delay: 800,
        use: "For a page with many links, so cards do not open by accident.",
    },
];

export function HoverCardDelayDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            {DELAYS.map(({ label, delay, use }) => (
                <HoverCard key={label} openDelay={delay}>
                    <HoverCardTrigger>
                        <Button variant="outline">{label}</Button>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-56 text-sm">
                        <p className="font-semibold">
                            Opens after {delay} milliseconds
                        </p>
                        <p className="text-muted-foreground">{use}</p>
                    </HoverCardContent>
                </HoverCard>
            ))}
        </div>
    );
}
