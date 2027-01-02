"use client";

import { type JSX, useState } from "react";

import { Progress } from "@/components/ui/progress";

const GUIDE = [
    {
        title: "Install",
        text: "Add the package to your app. The command sets up the files that the components need.",
    },
    {
        title: "Add a component",
        text: "Pick a component and add it by its name. Its code is copied into your project, so you can change every line.",
    },
    {
        title: "Change the theme",
        text: "Colors, radius and shadows are variables in one file. Change them there and every component follows.",
    },
    {
        title: "Stay up to date",
        text: "Read the release notes, then update the components that you want. The rest stay as they are.",
    },
];

export function ProgressReadingDemo(): JSX.Element {
    const [percent, setPercent] = useState(0);

    return (
        <div className="w-full max-w-sm overflow-hidden rounded-xl border">
            <Progress
                value={percent}
                size="sm"
                variant="secondary"
                label="How much you have read"
                className="rounded-none border-0"
            />
            <div
                role="region"
                aria-label="Quick guide"
                tabIndex={0}
                className="h-56 space-y-4 overflow-y-auto p-6 text-sm -outline-offset-2"
                onScroll={({ currentTarget: box }) =>
                    setPercent(
                        (box.scrollTop /
                            (box.scrollHeight - box.clientHeight)) *
                            100,
                    )
                }
            >
                {GUIDE.map(({ title, text }) => (
                    <div key={title}>
                        <h4 className="font-semibold">{title}</h4>
                        <p>{text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
