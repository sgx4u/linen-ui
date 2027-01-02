import type { JSX } from "react";
import {
    CalendarIcon,
    ChartColumnIcon,
    CommandIcon,
    MessagesSquareIcon,
    PaletteIcon,
    TableIcon,
} from "lucide-react";
import NextLink from "next/link";

import {
    Carousel,
    CarouselContent,
    CarouselDots,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";

const elements = [
    {
        name: "Calendar",
        text: "Pick a day or a range of days.",
        href: "/docs/elements/calendar",
        Icon: CalendarIcon,
    },
    {
        name: "Chart",
        text: "Draw numbers as lines or bars.",
        href: "/docs/elements/chart",
        Icon: ChartColumnIcon,
    },
    {
        name: "Chat",
        text: "Show a talk with an AI agent.",
        href: "/docs/elements/chat",
        Icon: MessagesSquareIcon,
    },
    {
        name: "Command",
        text: "Find an action from the keyboard.",
        href: "/docs/elements/command",
        Icon: CommandIcon,
    },
    {
        name: "Data Table",
        text: "Sort, filter and select rows.",
        href: "/docs/elements/data-table",
        Icon: TableIcon,
    },
    {
        name: "Color Picker",
        text: "Choose a color for a theme.",
        href: "/docs/elements/color-picker",
        Icon: PaletteIcon,
    },
];

export function CarouselSlidesPerViewDemo(): JSX.Element {
    return (
        <Carousel
            label="Elements to try"
            count={elements.length}
            perView={2}
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {elements.map(({ name, text, href, Icon }) => (
                    <CarouselItem key={name}>
                        <NextLink
                            href={href}
                            className="flex h-full flex-col gap-3 rounded-xl border p-4 transition-colors hover:bg-muted-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                        >
                            <span className="flex size-10 items-center justify-center rounded-md bg-muted-light text-primary">
                                <Icon className="size-5" aria-hidden="true" />
                            </span>
                            <span className="flex flex-col">
                                <span className="text-lg leading-6 font-semibold">
                                    {name}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                    {text}
                                </span>
                            </span>
                        </NextLink>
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
