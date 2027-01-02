"use client";

import { type JSX, useId, useState } from "react";
import {
    CaptionsIcon,
    MoonIcon,
    SparklesIcon,
    SquareRoundCornerIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Switch } from "@/components/ui/switch";

const settings = [
    {
        key: "dark",
        title: "Dark mode",
        text: "Easier at night",
        icon: MoonIcon,
    },
    {
        key: "round",
        title: "Round corners",
        text: "Softer edges",
        icon: SquareRoundCornerIcon,
    },
    {
        key: "caption",
        title: "Caption",
        text: "Words below it",
        icon: CaptionsIcon,
    },
    {
        key: "color",
        title: "Full color",
        text: "Off turns it gray",
        icon: SparklesIcon,
    },
];

export function SwitchDefaultDemo(): JSX.Element {
    const id = useId();
    const [on, setOn] = useState(["round", "caption", "color"]);

    return (
        <div className="grid w-full max-w-3xl items-center gap-6 tablet:grid-cols-2">
            <ul className="flex flex-col gap-0.5">
                {settings.map(({ key, title, text, icon: Icon }) => (
                    <li key={key}>
                        <label className="flex cursor-pointer items-center gap-2 rounded-xl p-2 hover:bg-muted-accent">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted-accent">
                                <Icon className="size-5" aria-hidden="true" />
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col text-sm">
                                <span
                                    id={`${id}-${key}`}
                                    className="font-medium"
                                >
                                    {title}
                                </span>
                                <span
                                    id={`${id}-${key}-text`}
                                    className="text-muted-foreground"
                                >
                                    {text}
                                </span>
                            </span>
                            <Switch
                                aria-labelledby={`${id}-${key}`}
                                aria-describedby={`${id}-${key}-text`}
                                checked={on.includes(key)}
                                onCheckedChange={(checked) =>
                                    setOn(
                                        checked
                                            ? [...on, key]
                                            : on.filter((one) => one !== key),
                                    )
                                }
                            />
                        </label>
                    </li>
                ))}
            </ul>

            <figure
                className={cn(
                    "flex h-72 flex-col gap-1.5 border p-2 transition-all duration-slow motion-reduce:transition-none",
                    on.includes("dark")
                        ? "bg-dark text-light"
                        : "bg-light text-dark",
                    on.includes("round") ? "rounded-xl" : "rounded-none",
                )}
            >
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/32.webp`}
                    alt="Cherry blossoms on a branch"
                    className={cn(
                        "min-h-0 w-full flex-1 object-cover transition-all duration-slow motion-reduce:transition-none",
                        on.includes("round") && "rounded-md",
                        !on.includes("color") && "grayscale",
                    )}
                />
                {on.includes("caption") && (
                    <figcaption className="p-2 text-sm">
                        <span className="block font-medium">
                            Cherry blossom
                        </span>
                        A card made with linen-ui
                    </figcaption>
                )}
            </figure>
        </div>
    );
}
