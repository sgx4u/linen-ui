"use client";

import { type JSX, useRef, useState } from "react";
import { MoonIcon, PaletteIcon, SquareRoundCornerIcon } from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { StickyBox } from "@/components/ui/sticky-box";

const colors = [
    { name: "Primary", className: "bg-primary" },
    { name: "Secondary", className: "bg-secondary" },
    { name: "Success", className: "bg-success" },
    { name: "Danger", className: "bg-danger" },
];

const corners = ["rounded-sm", "rounded-md", "rounded-lg", "rounded-xl"];

const sections = [
    {
        title: "Colors",
        icon: PaletteIcon,
        text: "Every color is a variable in globals.css. Change its value, and all the elements that use it follow.",
        visual: (
            <ul className="grid grid-cols-2 gap-4 mobile:grid-cols-4">
                {colors.map(({ name, className }) => (
                    <li key={name} className="flex flex-col gap-1.5 text-xs">
                        <span className={cn("h-14 rounded-md", className)} />
                        {name}
                    </li>
                ))}
            </ul>
        ),
    },
    {
        title: "Corners",
        icon: SquareRoundCornerIcon,
        text: "One radius variable sets how round everything is. The smaller and larger corners are worked out from it.",
        visual: (
            <ul className="grid grid-cols-2 gap-4 mobile:grid-cols-4">
                {corners.map((corner) => (
                    <li key={corner} className="flex flex-col gap-1.5 text-xs">
                        <span
                            className={cn(
                                "h-14 border bg-muted-accent",
                                corner,
                            )}
                        />
                        {corner}
                    </li>
                ))}
            </ul>
        ),
    },
    {
        title: "Dark mode",
        icon: MoonIcon,
        text: "The dark theme has its own values for the same variables. Change both, so the text stays easy to read.",
        visual: (
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/136.webp`}
                alt="A white fingerprint on black"
                className="h-40 w-full rounded-md object-cover"
            />
        ),
    },
];

export function StickyBoxDefaultDemo(): JSX.Element {
    const page = useRef<HTMLDivElement>(null);
    const bar = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const [stuck, setStuck] = useState(false);

    /** Where to scroll for each section, one pixel on so the bar is pinned. */
    function getStarts(): number[] {
        const parts = page.current?.querySelectorAll("section") ?? [];

        return Array.from(
            parts,
            (part) => part.offsetTop - (bar.current?.offsetHeight ?? 0) + 1,
        );
    }

    function handleScroll(): void {
        if (!page.current) return;

        const { scrollTop, scrollHeight, clientHeight } = page.current;
        const atEnd = scrollTop + clientHeight >= scrollHeight - 1;
        const passed = getStarts().filter((start) => start <= scrollTop + 2);

        setActive(atEnd ? sections.length - 1 : Math.max(passed.length - 1, 0));
    }

    return (
        <div
            ref={page}
            className="relative h-112 w-full max-w-2xl overflow-y-auto scroll-smooth rounded-xl border motion-reduce:scroll-auto"
            onScroll={handleScroll}
        >
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/23.webp`}
                alt="Purple lilac in bloom"
                className="h-40 w-full object-cover"
            />
            <div className="p-6">
                <h3 className="text-lg leading-6 font-semibold">
                    Make the theme yours
                </h3>
                <p className="text-sm text-muted-foreground">
                    Three small changes that give every page your own look.
                </p>
            </div>

            <StickyBox ref={bar} onStuckChange={setStuck}>
                <nav
                    aria-label="Sections of the guide"
                    className="flex gap-1 border-y bg-background p-1 transition-shadow in-data-stuck:border-t-transparent in-data-stuck:shadow-md"
                >
                    {sections.map(({ title, icon: Icon }, index) => {
                        const current = stuck && index === active;

                        return (
                            <Button
                                key={title}
                                size="sm"
                                variant="ghost"
                                aria-current={current ? "true" : undefined}
                                className={cn(
                                    "flex-1 px-2",
                                    current && "bg-muted-light",
                                )}
                                onClick={() =>
                                    page.current?.scrollTo({
                                        top: getStarts()[index] ?? 0,
                                    })
                                }
                            >
                                <Icon
                                    className="hidden mobile:block"
                                    aria-hidden="true"
                                />
                                {title}
                            </Button>
                        );
                    })}
                </nav>
            </StickyBox>

            {sections.map(({ title, text, visual }) => (
                <section key={title} className="flex flex-col gap-3 p-6 pb-8">
                    <div>
                        <h4 className="text-sm font-semibold">{title}</h4>
                        <p className="text-sm text-muted-foreground">{text}</p>
                    </div>
                    {visual}
                </section>
            ))}
        </div>
    );
}
