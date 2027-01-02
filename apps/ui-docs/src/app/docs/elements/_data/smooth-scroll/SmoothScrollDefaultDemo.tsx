import type { JSX } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { SmoothScroll } from "@/components/ui/smooth-scroll";

const parts = [
    {
        title: "Start with the colors",
        text: "Pick one main color, then let the light and dark shades follow from it. Every button, badge and link reads the same value.",
        pictures: [
            { file: 12, alt: "Round green leaves with drops of water" },
            { file: 95, alt: "Dark office towers seen from below" },
        ],
    },
    {
        title: "Round the corners",
        text: "One value sets the corners of the whole library. A small one looks strict, and a large one looks soft.",
        pictures: [
            { file: 88, alt: "Pastel shapes" },
            { file: 25, alt: "Red canna lily" },
        ],
    },
    {
        title: "Check the dark side",
        text: "Look at each page in dark mode too. Lines and quiet text need the most care there.",
        pictures: [
            { file: 123, alt: "A small pink rose in a dark garden" },
            { file: 110, alt: "A robot hand that holds a glowing brain" },
        ],
    },
    {
        title: "Give it room",
        text: "Space tells the reader what belongs together. Use a little inside a group, and more between two groups.",
        pictures: [
            { file: 60, alt: "A tall tree seen from below" },
            { file: 108, alt: "A red candle in the dark" },
        ],
    },
];

export function SmoothScrollDefaultDemo(): JSX.Element {
    return (
        <SmoothScroll
            role="region"
            aria-label="Make a theme"
            tabIndex={0}
            className="h-110 w-full max-w-2xl scrollbar-thin overflow-y-auto overscroll-contain rounded-xl border"
        >
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/44.webp`}
                alt="A field of ripe rice"
                className="h-56 w-full object-cover"
            />
            <article className="space-y-8 p-6">
                <header>
                    <p className="text-sm text-muted-foreground">
                        Guide by the Theme Designer
                    </p>
                    <h3 className="text-xl font-bold laptop:text-2xl">
                        Make a theme
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Four small steps take you from the first color to a
                        finished look. Scroll to read on.
                    </p>
                </header>
                {parts.map(({ title, text, pictures }) => (
                    <section key={title} className="space-y-3">
                        <div>
                            <h4 className="text-lg font-semibold laptop:text-xl">
                                {title}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {text}
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {pictures.map(({ file, alt }) => (
                                <img
                                    key={file}
                                    src={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                                    alt={alt}
                                    className="aspect-4/3 w-full rounded-md object-cover"
                                />
                            ))}
                        </div>
                    </section>
                ))}
                <Button asChild>
                    <Link href="/docs/styling">
                        Open the styling docs
                        <ArrowRightIcon aria-hidden="true" />
                    </Link>
                </Button>
            </article>
        </SmoothScroll>
    );
}
