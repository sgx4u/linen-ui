import {
    HammerIcon,
    LightbulbIcon,
    RocketIcon,
    ShieldCheckIcon,
} from "lucide-react";
import type { JSX } from "react";

import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";

const STEPS = [
    { title: "Plan", icon: LightbulbIcon, status: "completed" },
    { title: "Build", icon: HammerIcon, status: "completed" },
    { title: "Check", icon: ShieldCheckIcon, status: "active" },
    { title: "Release", icon: RocketIcon, status: "pending" },
] as const;

const ORIENTATIONS = [
    { name: "Horizontal", value: "horizontal", wide: true },
    { name: "Horizontal reverse", value: "horizontal-reverse", wide: true },
    { name: "Vertical", value: "vertical", wide: false },
    { name: "Vertical reverse", value: "vertical-reverse", wide: false },
] as const;

export function TimelineOrientationDemo(): JSX.Element {
    return (
        <div className="mx-auto grid w-full max-w-lg grid-cols-2 gap-6">
            {ORIENTATIONS.map(({ name, value, wide }) => (
                <div
                    key={value}
                    className={`grid justify-items-center gap-3 ${wide ? "col-span-2" : ""}`}
                >
                    <p className="text-sm text-muted-foreground">{name}</p>
                    <Timeline
                        aria-label={`Release, ${name.toLowerCase()}`}
                        orientation={value}
                        variant="filled"
                        size="xl"
                        className={wide ? "w-full gap-2" : "gap-4"}
                    >
                        {STEPS.map((step) => (
                            <TimelineItem key={step.title} status={step.status}>
                                <TimelineStep>
                                    <step.icon className="size-4" />
                                </TimelineStep>
                                <TimelineConnector />
                                <TimelineContent className="text-sm leading-8 font-medium">
                                    {step.title}
                                </TimelineContent>
                            </TimelineItem>
                        ))}
                    </Timeline>
                </div>
            ))}
        </div>
    );
}
