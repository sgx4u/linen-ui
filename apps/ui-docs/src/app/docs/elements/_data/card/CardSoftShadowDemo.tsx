import type { JSX } from "react";

import { Card, CardDescription, CardTitle } from "@/components/ui/card";

const CARDS = [
    {
        title: "Always there",
        text: "A glow of the same strength on every side.",
        className: "shadow-soft",
    },
    {
        title: "Under the pointer",
        text: "Move the pointer over the card, and the glow fades in.",
        className: "transition-shadow duration-slow hover:shadow-soft motion-reduce:transition-none",
    },
];

export function CardSoftShadowDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-4 tablet:grid-cols-2">
            {CARDS.map(({ title, text, className }) => (
                <Card key={title} variant="outline" className={className}>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{text}</CardDescription>
                </Card>
            ))}
        </div>
    );
}
