"use client";

import { type JSX, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { file: 9, alt: "Meadow flowers" },
    { file: 129, alt: "Red berries among brown leaves" },
    { file: 93, alt: "The top of a tall tower on white" },
    { file: 26, alt: "Lilac petals" },
];

const buttonClasses = "rounded-full bg-light text-dark hover:bg-light hover:brightness-95";

export function KeyboardShortcutHiddenDemo(): JSX.Element {
    const [index, setIndex] = useState(0);
    const picture = PICTURES[index]!;

    function move(step: number): void {
        setIndex(
            (previous) => (previous + step + PICTURES.length) % PICTURES.length,
        );
    }

    return (
        <div className="w-full max-w-xl space-y-3">
            <div className="relative overflow-hidden rounded-xl">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/${picture.file}.webp`}
                    alt={picture.alt}
                    className="aspect-video w-full"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-linear-to-t from-dark to-transparent p-3 pt-12 text-light">
                    <p role="status" className="me-auto text-sm font-medium">
                        {picture.alt}
                    </p>
                    <Button
                        size="icon-sm"
                        aria-label="Previous picture"
                        className={buttonClasses}
                        onClick={() => move(-1)}
                    >
                        <ArrowLeftIcon aria-hidden="true" />
                        <KeyboardShortcut keys="left" hidden />
                    </Button>
                    <Button
                        size="icon-sm"
                        aria-label="Next picture"
                        className={buttonClasses}
                        onClick={() => move(1)}
                    >
                        <ArrowRightIcon aria-hidden="true" />
                        <KeyboardShortcut keys="right" hidden />
                    </Button>
                </div>
            </div>
            <p className="text-center text-sm text-muted-foreground">
                Use the left and right arrow keys.
            </p>
        </div>
    );
}
