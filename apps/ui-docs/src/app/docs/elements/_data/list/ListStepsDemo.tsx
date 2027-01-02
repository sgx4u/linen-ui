import type { JSX } from "react";

import { List, ListItem } from "@/components/ui/list";

const STEPS = [
    {
        title: "Set up your project",
        text: "It writes the settings and adds the theme to your styles.",
        command: "pnpm dlx linen-ui@latest init",
    },
    {
        title: "Add a component",
        text: "Its code is copied into your components folder.",
        command: "pnpm dlx linen-ui@latest add button",
    },
    {
        title: "Use it on a page",
        text: "Import it from your own folder.",
        command: 'import { Button } from "@/components/ui/button";',
    },
];

export function ListStepsDemo(): JSX.Element {
    return (
        <List
            as="ol"
            className="w-full max-w-xl space-y-4 ps-7 marker:font-semibold"
        >
            {STEPS.map(({ title, text, command }) => (
                <ListItem key={title} className="ps-1">
                    <p className="font-semibold">{title}</p>
                    <p className="text-sm text-muted-foreground">{text}</p>
                    {/* It scrolls on a phone, so the keys have to reach it. */}
                    <pre
                        role="region"
                        aria-label={`Code: ${title}`}
                        tabIndex={0}
                        className="mt-3 overflow-x-auto rounded-xl bg-muted-accent p-3 font-mono text-sm"
                    >
                        <code>{command}</code>
                    </pre>
                </ListItem>
            ))}
        </List>
    );
}
