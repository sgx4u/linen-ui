import type { JSX } from "react";
import { Languages } from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { DirectionProvider } from "@/components/ui/direction-provider";
import { Image } from "@/components/ui/image";

const colors = [
    { name: "primary", className: "bg-primary" },
    { name: "secondary", className: "bg-secondary" },
    { name: "success", className: "bg-success" },
    { name: "warn", className: "bg-warn" },
    { name: "danger", className: "bg-danger" },
];

const themes = [
    {
        title: "Light",
        text: "The colors in :root",
        image: `${URLS.IMAGE_URLS.NATURE}/88.webp`,
        alt: "Round pastel shapes floating in the air",
    },
    {
        title: "Dark",
        text: "The colors in .dark",
        image: `${URLS.IMAGE_URLS.NATURE}/72.webp`,
        alt: "Three hexagons over a blue bay",
    },
];

const directions = [
    { direction: "ltr", title: "Left to right", text: "English, Hindi" },
    { direction: "rtl", title: "Right to left", text: "Arabic, Hebrew" },
] as const;

export function AccordionMultipleDemo(): JSX.Element {
    return (
        <Accordion
            multiple
            className="max-w-lg"
            defaultValue={["colors", "dark"]}
        >
            <AccordionItem value="colors">
                <AccordionTrigger>How do I change the colors?</AccordionTrigger>
                <AccordionContent className="space-y-3 text-sm">
                    <p>
                        Edit the variables in globals.css. Every component reads
                        its colors from there, so one change reaches all of
                        them.
                    </p>
                    <ul className="grid grid-cols-3 gap-4 mobile:grid-cols-5">
                        {colors.map(({ name, className }) => (
                            <li
                                key={name}
                                className="space-y-1.5 text-center text-xs font-medium"
                            >
                                <span
                                    className={cn(
                                        "block h-10 rounded-md",
                                        className,
                                    )}
                                />
                                {name}
                            </li>
                        ))}
                    </ul>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="dark">
                <AccordionTrigger>Does it support dark mode?</AccordionTrigger>
                <AccordionContent className="space-y-3 text-sm">
                    <p>
                        Yes. The theme holds one set of colors for light and one
                        for dark, and the components follow the active one.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        {themes.map(({ title, text, image, alt }) => (
                            <Card key={title} variant="outline" size="xs">
                                <Image
                                    src={image}
                                    alt={alt}
                                    className="h-24 w-full rounded-md"
                                />
                                <CardTitle className="text-sm">
                                    {title}
                                </CardTitle>
                                <CardDescription>{text}</CardDescription>
                            </Card>
                        ))}
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="rtl">
                <AccordionTrigger>
                    Does it work in right-to-left languages?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-sm">
                    <p>
                        Yes. Spacing and alignment follow the reading direction,
                        which you can set with the DirectionProvider.
                    </p>
                    <div className="grid gap-4 mobile:grid-cols-2">
                        {directions.map(({ direction, title, text }) => (
                            <DirectionProvider key={direction} dir={direction}>
                                <Card variant="accent" size="xs">
                                    <CardTitle className="flex items-center gap-2 text-sm">
                                        <Languages
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        {title}
                                    </CardTitle>
                                    <CardDescription>{text}</CardDescription>
                                </Card>
                            </DirectionProvider>
                        ))}
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
