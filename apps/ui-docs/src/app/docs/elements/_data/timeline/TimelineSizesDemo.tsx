"use client";

import { type JSX, useState } from "react";

import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

// The title is as tall as the marker beside it, so both stay on one line.
const SIZES = [
    { value: "xs", name: "XS", title: "text-xs leading-4" },
    { value: "sm", name: "SM", title: "text-sm leading-5" },
    { value: "md", name: "Default", title: "text-base leading-6" },
    { value: "lg", name: "LG", title: "text-lg leading-7" },
    { value: "xl", name: "XL", title: "text-xl leading-8" },
] as const;

const STEPS = [
    {
        title: "Read the guide",
        text: "Learn how the elements are named and built.",
        status: "completed",
    },
    {
        title: "Change one element",
        text: "Keep the change small, so it is easy to review.",
        status: "active",
    },
    {
        title: "Ask for a review",
        text: "Say what changed and which checks you ran.",
        status: "pending",
    },
] as const;

export function TimelineSizesDemo(): JSX.Element {
    const [value, setValue] = useState("md");
    const size = SIZES.find((item) => item.value === value) ?? SIZES[2];

    return (
        <div className="mx-auto grid w-full max-w-md gap-6">
            <div className="flex justify-center">
                <ToggleGroup
                    label="Size of the markers"
                    size="md"
                    value={[value]}
                    onValueChange={([next]) => {
                        if (next !== undefined) setValue(next);
                    }}
                    className="flex-nowrap"
                >
                    {SIZES.map((item) => (
                        <ToggleGroupItem
                            key={item.value}
                            value={item.value}
                            className="px-2 mobile:px-3"
                        >
                            {item.name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>
            <Timeline
                aria-label="How to contribute"
                variant="content"
                size={size.value}
                className="mx-auto min-h-48"
            >
                {STEPS.map(({ title, text, status }) => (
                    <TimelineItem key={title} status={status}>
                        <TimelineStep />
                        <TimelineConnector />
                        <TimelineContent>
                            <p className={`font-medium ${size.title}`}>
                                {title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {text}
                            </p>
                        </TimelineContent>
                    </TimelineItem>
                ))}
            </Timeline>
        </div>
    );
}
