import type { JSX } from "react";

import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
} from "@/components/ui/card";
import {
    Carousel,
    CarouselContent,
    CarouselDots,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";

const tips = [
    {
        title: "The code is yours",
        text: "The command copies each component into your project, so you can change any part of it.",
        points: ["Rename it", "Change its classes", "Add a variant"],
    },
    {
        title: "Dark mode is built in",
        text: "Every color has a light and a dark value.",
    },
    {
        title: "Made for the keyboard",
        text: "You can use every element without a mouse.",
        points: [
            "Tab goes to the next control",
            "The arrow keys move inside a menu",
            "Enter and Space press a button",
            "Escape closes a menu",
        ],
    },
    {
        title: "Add only what you need",
        text: "A project holds the components you add and nothing else.",
        points: ["One command", "One folder for each component"],
    },
];

export function CarouselAlignDemo(): JSX.Element {
    return (
        <Carousel
            label="Good to know"
            count={tips.length}
            className="w-full max-w-md"
        >
            <CarouselContent className="items-center">
                {tips.map((tip) => (
                    <CarouselItem key={tip.title}>
                        <Card variant="outline">
                            <CardTitle>{tip.title}</CardTitle>
                            <CardDescription>{tip.text}</CardDescription>
                            {tip.points && (
                                <CardContent>
                                    <ul className="flex list-disc flex-col gap-2 ps-5 text-sm">
                                        {tip.points.map((point) => (
                                            <li key={point}>{point}</li>
                                        ))}
                                    </ul>
                                </CardContent>
                            )}
                        </Card>
                    </CarouselItem>
                ))}
            </CarouselContent>

            <div className="mbs-3 flex items-center justify-between">
                <div className="flex gap-2">
                    <CarouselPrevious className="m-0" />
                    <CarouselNext className="m-0" />
                </div>
                <CarouselDots className="pt-0" />
            </div>
        </Carousel>
    );
}
