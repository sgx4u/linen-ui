"use client";

import { type JSX, useRef, useState } from "react";
import { ArrowUpIcon } from "lucide-react";

import { FloatingActionButton } from "@/components/ui/floating-action-button";
import { Image } from "@/components/ui/image";
import { ScrollArea } from "@/components/ui/scroll-area";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const PARTS = [
    {
        title: "Start with one button",
        text: "Add the Button first and use it on a real page. You see at once how the parts of the library fit your own design.",
    },
    {
        title: "Then change the theme",
        text: "Your colors and corners live in one CSS file. Change them there, and every element follows.",
    },
    {
        title: "Own the files",
        text: "The add command copies each element into your project. Open the file and change what you need.",
    },
    {
        title: "Test with the keyboard",
        text: "Go through your page with Tab, Enter and Escape. The elements move the focus for you, so you only check your own parts.",
    },
];

export function FloatingActionButtonTopDemo(): JSX.Element {
    const area = useRef<HTMLDivElement>(null);
    const [isDown, setIsDown] = useState(false);

    return (
        <div className="w-full max-w-xl transform-gpu overflow-hidden rounded-xl border">
            <ScrollArea
                ref={area}
                label="Your first page"
                className="h-88"
                onScroll={(event) =>
                    setIsDown(event.currentTarget.scrollTop > 120)
                }
            >
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/135.webp`}
                    alt="Water in low light"
                    className="h-44 w-full object-cover"
                />
                <article className="space-y-6 p-6 pbe-24">
                    <p className="text-lg leading-6 font-semibold">
                        Your first page
                    </p>
                    {PARTS.map(({ title, text }) => (
                        <section key={title} className="text-sm">
                            <p className="font-semibold">{title}</p>
                            <p className="text-muted-foreground">{text}</p>
                        </section>
                    ))}
                </article>
            </ScrollArea>
            <FloatingActionButton
                aria-label="Back to the top"
                className={cn(
                    "transition motion-reduce:transition-none",
                    !isDown && "invisible translate-y-4 opacity-0",
                )}
                onClick={() => {
                    area.current?.focus();
                    area.current?.scrollTo({
                        top: 0,
                        behavior: matchMedia("(prefers-reduced-motion: reduce)")
                            .matches
                            ? "auto"
                            : "smooth",
                    });
                }}
            >
                <ArrowUpIcon className="size-6" aria-hidden="true" />
            </FloatingActionButton>
        </div>
    );
}
