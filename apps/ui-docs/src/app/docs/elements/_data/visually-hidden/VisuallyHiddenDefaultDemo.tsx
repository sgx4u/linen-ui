"use client";

import { type JSX, useState } from "react";
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    DownloadIcon,
    HeartIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { id: 135, alt: "Dark water in the evening light" },
    { id: 77, alt: "Floating glass" },
    { id: 137, alt: "White bougainvillea in warm light" },
    { id: 101, alt: "Fruit and vegetables at a market" },
    { id: 113, alt: "A laptop on a wooden desk under a lamp" },
];

export function VisuallyHiddenDefaultDemo(): JSX.Element {
    const [index, setIndex] = useState(0);
    const [saved, setSaved] = useState<readonly number[]>([]);
    const [isShown, setIsShown] = useState(false);
    const { id, alt } = PICTURES[index] ?? { id: 135, alt: "" };
    const src = `${URLS.IMAGE_URLS.NATURE}/${id}.webp`;
    const isSaved = saved.includes(id);

    // Only for this example: shows the words that are hidden in a real page.
    const words = cn(
        isShown &&
            "not-sr-only rounded-md bg-warn px-1.5 text-xs text-warn-foreground",
    );

    const go = (step: number): void => {
        setIndex((index + step + PICTURES.length) % PICTURES.length);
    };

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <div className="relative overflow-hidden rounded-xl">
                <img
                    src={src}
                    alt={alt}
                    className="aspect-video w-full object-cover"
                />
                <p className="absolute start-3 top-3 flex items-center gap-1.5 rounded-full bg-light px-2 py-1 text-xs text-dark tabular-nums">
                    <span aria-hidden="true">
                        {index + 1}/{PICTURES.length}
                    </span>
                    <VisuallyHidden className={words}>
                        Picture {index + 1} of {PICTURES.length}
                    </VisuallyHidden>
                </p>
            </div>
            <div
                className={cn(
                    "justify-center gap-2",
                    isShown ? "grid *:w-full mobile:grid-cols-2" : "flex",
                )}
            >
                <Button
                    variant="outline"
                    size={isShown ? "md" : "icon"}
                    onClick={() => {
                        go(-1);
                    }}
                >
                    <ArrowLeftIcon aria-hidden="true" />
                    <VisuallyHidden className={words}>
                        Previous picture
                    </VisuallyHidden>
                </Button>
                <Button
                    variant="outline"
                    size={isShown ? "md" : "icon"}
                    onClick={() => {
                        go(1);
                    }}
                >
                    <ArrowRightIcon aria-hidden="true" />
                    <VisuallyHidden className={words}>
                        Next picture
                    </VisuallyHidden>
                </Button>
                <Button
                    variant="outline"
                    size={isShown ? "md" : "icon"}
                    aria-pressed={isSaved}
                    onClick={() => {
                        setSaved(
                            isSaved
                                ? saved.filter((one) => one !== id)
                                : [...saved, id],
                        );
                    }}
                >
                    <HeartIcon
                        className={cn(
                            isSaved && "fill-current text-danger-dark",
                        )}
                        aria-hidden="true"
                    />
                    <VisuallyHidden className={words}>
                        Save the picture
                    </VisuallyHidden>
                </Button>
                <Button
                    asChild
                    variant="outline"
                    size={isShown ? "md" : "icon"}
                >
                    <a href={src} download>
                        <DownloadIcon aria-hidden="true" />
                        <VisuallyHidden className={words}>
                            Download the picture
                        </VisuallyHidden>
                    </a>
                </Button>
            </div>
            <div className="flex justify-center">
                <Switch
                    label="Show the hidden words"
                    checked={isShown}
                    onCheckedChange={setIsShown}
                />
            </div>
        </div>
    );
}
