import type { JSX } from "react";

import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";

import { Panel, Plane, Scene } from "../frame";

const STEPS = [
    { title: "Branch created", text: "Work starts here", status: "completed" },
    {
        title: "Component built",
        text: "Both themes look right",
        status: "completed",
    },
    {
        title: "Checks running",
        text: "Types, lint and tests",
        status: "active",
    },
    {
        title: "Open for review",
        text: "A second pair of eyes",
        status: "pending",
    },
] as const;

export default function TimelineScene(): JSX.Element {
    return (
        <Scene tone={5} toneEnd={2} pattern="dots">
            <Plane x={600} y={350} width={320} scale={2.1} tiltY={-16}>
                <Panel className="p-6">
                    <Timeline
                        aria-label="Release"
                        variant="content"
                        className="gap-6"
                    >
                        {STEPS.map(({ title, text, status }) => (
                            <TimelineItem key={title} status={status}>
                                <TimelineStep />
                                <TimelineConnector />
                                <TimelineContent>
                                    <p className="font-semibold">{title}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {text}
                                    </p>
                                </TimelineContent>
                            </TimelineItem>
                        ))}
                    </Timeline>
                </Panel>
            </Plane>
        </Scene>
    );
}
