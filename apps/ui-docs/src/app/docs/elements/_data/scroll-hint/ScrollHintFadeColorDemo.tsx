import type { JSX } from "react";

import { ScrollHint } from "@/components/ui/scroll-hint";

const STEPS = [
    {
        title: "Add an element",
        text: "Run the add command. It puts the files into your own project.",
    },
    {
        title: "Set your theme",
        text: "Colors, radius and fonts are variables in one CSS file.",
    },
    {
        title: "Build a page",
        text: "Import the elements you added and put them together.",
    },
    {
        title: "Make it yours",
        text: "The code is in your project, so you can change any part of it.",
    },
];

export function ScrollHintFadeColorDemo(): JSX.Element {
    return (
        // The edges fade to the same color as the box.
        <ScrollHint
            label="First steps"
            fadeColor="muted-light"
            className="h-52 w-full max-w-xs rounded-xl bg-muted-light"
        >
            <ol className="space-y-4 p-6 text-sm">
                {STEPS.map(({ title, text }) => (
                    <li key={title}>
                        <p className="font-medium">{title}</p>
                        <p>{text}</p>
                    </li>
                ))}
            </ol>
        </ScrollHint>
    );
}
