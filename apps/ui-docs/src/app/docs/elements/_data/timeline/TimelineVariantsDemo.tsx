import type { JSX } from "react";

import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";

const VARIANTS = [
    { name: "Default", variant: "outline" },
    { name: "Filled", variant: "filled" },
    { name: "Content", variant: "content" },
] as const;

const STEPS = [
    { text: "Branch created", status: "completed" },
    { text: "Element built", status: "completed" },
    { text: "Checks running", status: "active" },
    { text: "Open for review", status: "pending" },
] as const;

export function TimelineVariantsDemo(): JSX.Element {
    return (
        <div className="mx-auto grid w-max gap-6 tablet:grid-cols-3">
            {VARIANTS.map(({ name, variant }) => (
                <div key={variant} className="space-y-3">
                    <p className="text-sm text-muted-foreground">{name}</p>
                    <Timeline
                        aria-label={`${name} markers`}
                        variant={variant}
                        className="gap-4"
                    >
                        {STEPS.map(({ text, status }) => (
                            <TimelineItem key={text} status={status}>
                                <TimelineStep />
                                <TimelineConnector />
                                <TimelineContent>{text}</TimelineContent>
                            </TimelineItem>
                        ))}
                    </Timeline>
                </div>
            ))}
        </div>
    );
}
