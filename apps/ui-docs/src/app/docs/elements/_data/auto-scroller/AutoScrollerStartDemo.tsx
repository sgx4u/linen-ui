import type { JSX } from "react";

import { AutoScroller } from "@/components/ui/auto-scroller";
import { Badge } from "@/components/ui/badge";

const changes = [
    {
        title: "Chat and Agent",
        text: "Messages, tools and sources, and the steps an agent takes.",
    },
    {
        title: "Navigation Menu",
        text: "Wide menus with groups, pictures and previews.",
    },
    {
        title: "Sidebar",
        text: "The pages of an app, which fold away on a small screen.",
    },
    {
        title: "Drawer",
        text: "A panel from any edge that you can drag to close.",
    },
    {
        title: "Questionnaire",
        text: "One question at a time, with choices or your own words.",
    },
    {
        title: "Time Picker",
        text: "Pick a time from a list, or type it.",
    },
    {
        title: "Direction Provider",
        text: "Turns a part of the page to right-to-left.",
    },
    {
        title: "Scroll Hint",
        text: "A soft edge that shows there is more to see.",
    },
];

export function AutoScrollerStartDemo(): JSX.Element {
    return (
        <div className="w-full max-w-md rounded-xl border">
            <div className="flex h-12 items-center gap-2 border-b px-6">
                <h3 className="text-lg leading-6 font-semibold">What is new</h3>
                <Badge variant="secondary-light">v1.0.0</Badge>
            </div>
            <div className="h-60 p-6">
                <AutoScroller
                    label="What is new"
                    follow={false}
                    buttonLabel="Go to the last change"
                >
                    <ul className="divide-y text-sm">
                        {changes.map(({ title, text }) => (
                            <li
                                key={title}
                                className="py-3 first:pt-0 last:pb-0"
                            >
                                <p className="font-medium">{title}</p>
                                <p className="text-muted-foreground">{text}</p>
                            </li>
                        ))}
                    </ul>
                </AutoScroller>
            </div>
        </div>
    );
}
