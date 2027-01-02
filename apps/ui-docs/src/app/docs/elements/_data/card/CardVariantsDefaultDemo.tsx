import type { JSX } from "react";

import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
    type CardVariantType,
} from "@/components/ui/card";

const cards: Array<{
    variant: CardVariantType;
    description: string;
    text: string;
}> = [
    {
        variant: "raised",
        description: "A border and a shadow.",
        text: "The look of a Card in linen-ui by default.",
    },
    {
        variant: "outline",
        description: "The border alone.",
        text: "List the packages of linen-ui.",
    },
    {
        variant: "lift",
        description: "Flat, and floats when you hover.",
        text: "Add only the components you need.",
    },
    {
        variant: "press",
        description: "Floats, and goes flat when you hover.",
        text: "Let AI agents build pages with them.",
    },
    {
        variant: "glow",
        description: "Lights up when you hover.",
        text: "Link to the page of a component.",
    },
    {
        variant: "soft",
        description: "A gray fill, no border.",
        text: "Group the linen-ui settings of a project.",
    },
    {
        variant: "inset",
        description: "Pressed into the page.",
        text: "Show how many components you added.",
    },
    {
        variant: "accent",
        description: "A colored line at the start.",
        text: "Mark the linen-ui release to install.",
    },
    {
        variant: "gradient",
        description: "A light color from the corner.",
        text: "Welcome people to linen-ui.",
    },
    {
        variant: "stacked",
        description: "Two sheets behind it.",
        text: "Open all the modules of linen-ui.",
    },
    {
        variant: "glass",
        description: "Shows what is behind it, blurred.",
        text: "Put it over a picture.",
    },
    {
        variant: "liquid",
        description: "Clear glass that bends at its edge.",
        text: "Put it over a picture.",
    },
];

export function CardVariantsDefaultDemo(): JSX.Element {
    return (
        <div className="grid w-full auto-rows-fr gap-8 mobile:grid-cols-2 desktop:grid-cols-3">
            {cards.map(({ variant, description, text }) => (
                <div key={variant} className="relative isolate">
                    {variant === "glass" && (
                        <>
                            <span className="absolute -start-3 -top-3 -z-10 size-24 rounded-full bg-secondary" />
                            <span className="absolute -end-3 -bottom-3 -z-10 size-28 rounded-full bg-tone-1" />
                        </>
                    )}
                    {variant === "liquid" && (
                        <>
                            <span className="absolute -start-3 -top-3 -z-10 size-24 rounded-full bg-warn" />
                            <span className="absolute -end-3 -bottom-3 -z-10 size-28 rounded-full bg-danger" />
                        </>
                    )}

                    <Card variant={variant} className="h-full">
                        <CardTitle className="capitalize">{variant}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                        <CardContent className="text-sm">{text}</CardContent>
                    </Card>
                </div>
            ))}
        </div>
    );
}
