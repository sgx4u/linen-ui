import {
    BlocksIcon,
    LayoutTemplateIcon,
    PaletteIcon,
    RocketIcon,
} from "lucide-react";
import type { JSX } from "react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Badge } from "@/components/ui/badge";
import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";
import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

const COLORS = [
    "bg-primary",
    "bg-secondary",
    "bg-success",
    "bg-warn",
    "bg-danger",
];

const PICTURES = [
    { file: 142, alt: "Bright pink flowers" },
    { file: 36, alt: "Flowers in a vase" },
    { file: 66, alt: "Peaks above the clouds" },
];

const STEPS = [
    {
        title: "Theme chosen",
        role: "Theme Designer",
        status: "completed",
        icon: PaletteIcon,
        text: "Every color comes from one file, in light and dark.",
        extra: (
            <div aria-hidden="true" className="flex gap-1.5">
                {COLORS.map((color) => (
                    <span
                        key={color}
                        className={`h-6 flex-1 rounded-md ${color}`}
                    />
                ))}
            </div>
        ),
    },
    {
        title: "Elements added",
        role: "Page Builder",
        status: "completed",
        icon: BlocksIcon,
        text: "One command copies the code into the project.",
        extra: (
            <code className="block rounded-md bg-muted-accent p-3 text-xs wrap-break-word">
                pnpm dlx linen-ui@latest add timeline
            </code>
        ),
    },
    {
        title: "Pages in progress",
        role: "Page Builder",
        status: "active",
        icon: LayoutTemplateIcon,
        text: "The gallery page is getting its pictures.",
        extra: (
            <div className="grid grid-cols-3 gap-2">
                {PICTURES.map(({ file, alt }) => (
                    <img
                        key={file}
                        src={`${URLS.IMAGE_URLS.NATURE}/${String(file)}.webp`}
                        alt={alt}
                        className="aspect-video w-full rounded-md object-cover"
                    />
                ))}
            </div>
        ),
    },
    {
        title: "Review and release",
        role: "Code Reviewer",
        status: "pending",
        icon: RocketIcon,
        text: "Two reviewers read the changes before they go live.",
        extra: (
            <div className="flex gap-2">
                <AvatarModule
                    name="Code Reviewer"
                    src={IMAGES.USER[0]}
                    size="sm"
                />
                <AvatarModule
                    name="Docs Writer"
                    src={IMAGES.USER[1]}
                    size="sm"
                />
            </div>
        ),
    },
] as const;

export function TimelineDefaultDemo(): JSX.Element {
    return (
        <Timeline
            aria-label="From theme to release"
            variant="filled"
            size="xl"
            className="mx-auto w-full max-w-lg"
        >
            {STEPS.map((step) => (
                <TimelineItem key={step.title} status={step.status}>
                    <TimelineStep>
                        <step.icon className="size-4" />
                    </TimelineStep>
                    <TimelineConnector />
                    <TimelineContent className="flex-1">
                        <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                            <p className="font-semibold">{step.title}</p>
                            <Badge variant="muted-light">{step.role}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {step.text}
                        </p>
                        <div className="pt-3">{step.extra}</div>
                    </TimelineContent>
                </TimelineItem>
            ))}
        </Timeline>
    );
}
