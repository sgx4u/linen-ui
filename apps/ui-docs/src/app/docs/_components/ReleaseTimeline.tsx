import type { JSX, ReactNode } from "react";

import { SiteText } from "@/app/_components/site/SiteText";
import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";

type ReleaseTimelinePropsType = {
    /** The releases, the latest first. */
    releases: Array<{ version: string; content: ReactNode }>;
    size: "xs" | "sm";
    className?: string;
};

/** Renders releases on a line, with a pulse around the latest one. */
export function ReleaseTimeline({
    releases,
    size,
    className,
}: ReleaseTimelinePropsType): JSX.Element {
    return (
        <Timeline size={size} className={className}>
            {releases.map(({ version, content }, index) => (
                <TimelineItem key={version}>
                    <TimelineStep
                        className={
                            index === 0
                                ? "heartbeat border-secondary text-secondary before:bg-secondary"
                                : "border-secondary-light before:bg-secondary-light"
                        }
                    />
                    <TimelineConnector className="bg-secondary-light" />
                    <TimelineContent className="-mbs-1">
                        <SiteText className="text-sm font-semibold">
                            {version}
                        </SiteText>
                        {content}
                    </TimelineContent>
                </TimelineItem>
            ))}
        </Timeline>
    );
}
