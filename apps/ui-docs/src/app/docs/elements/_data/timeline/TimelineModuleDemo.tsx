import Link from "next/link";
import type { JSX } from "react";

import { TimelineModule } from "@/components/ui/timeline-module";

const STEPS = [
    {
        title: "Install the library",
        text: "Set up the project with one command.",
        href: "/docs/installation",
    },
    {
        title: "Make the theme yours",
        text: "Change colors, fonts and corners in one file.",
        href: "/docs/styling",
    },
    {
        title: "Add the elements you need",
        text: "Each one becomes a file you can edit.",
        href: "/docs/components",
    },
    {
        title: "Stay up to date",
        text: "See what changed before you update.",
        href: "/docs/commands",
    },
];

export function TimelineModuleDemo(): JSX.Element {
    return (
        <TimelineModule
            aria-label="First steps"
            variant="content"
            size="lg"
            className="mx-auto w-full max-w-sm"
            items={STEPS.map(({ title, text, href }) => ({
                stepProps: { className: "text-foreground" },
                content: (
                    <>
                        <Link
                            href={href}
                            className="leading-7 font-medium underline-offset-4 hover:underline"
                        >
                            {title}
                        </Link>
                        <p className="text-sm text-muted-foreground">{text}</p>
                    </>
                ),
            }))}
        />
    );
}
