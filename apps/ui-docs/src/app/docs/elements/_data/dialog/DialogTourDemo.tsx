"use client";

import { type JSX, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const STEPS = [
    {
        picture: 40,
        title: "Start with one component",
        text: "Add a Button with one command. Its code is copied into your app, and from then on it is yours.",
    },
    {
        picture: 77,
        title: "Make it look like yours",
        text: "Change the colors in globals.css. Every component follows them, in the light and the dark theme.",
    },
    {
        picture: 110,
        title: "Build with an agent",
        text: "An agent puts the same components on a page. You keep the parts you like and change the rest.",
    },
];

export function DialogTourDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [at, setAt] = useState(0);
    const forward = useRef<HTMLElement>(null);
    const step = STEPS[at]!;
    const isLast = at === STEPS.length - 1;

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (next) setAt(0);
            }}
        >
            <DialogTrigger>Take the tour</DialogTrigger>
            <DialogContent
                size="sm"
                padding="none"
                className="max-h-[calc(100dvh-2rem)] overflow-auto"
            >
                <Image
                    key={step.picture}
                    src={`${URLS.IMAGE_URLS.NATURE}/${step.picture}.webp`}
                    alt=""
                    className="aspect-video w-full rounded-t-xl object-cover"
                />
                <div className="p-6">
                    <div aria-live="polite" className="min-h-28">
                        <DialogTitle>{step.title}</DialogTitle>
                        <DialogDescription>{step.text}</DialogDescription>
                    </div>
                    <div className="mbs-3 flex items-center justify-between gap-2">
                        <div
                            role="img"
                            aria-label={`Step ${at + 1} of ${STEPS.length}`}
                            className="flex gap-1.5"
                        >
                            {STEPS.map(({ title }, index) => (
                                <span
                                    key={title}
                                    data-active={index === at || undefined}
                                    className="h-1.5 w-1.5 rounded-full bg-muted transition-[width] data-active:w-5 data-active:bg-primary motion-reduce:transition-none"
                                />
                            ))}
                        </div>
                        <div className="flex gap-2">
                            {at > 0 && (
                                <Button
                                    variant="ghost"
                                    onClick={() => {
                                        setAt(at - 1);
                                        // The first step has no Back to keep the focus.
                                        if (at === 1) forward.current?.focus();
                                    }}
                                >
                                    <ArrowLeftIcon aria-hidden="true" />
                                    Back
                                </Button>
                            )}
                            <Button
                                ref={forward}
                                onClick={() =>
                                    isLast ? setOpen(false) : setAt(at + 1)
                                }
                            >
                                {isLast ? "Get started" : "Next"}
                                {!isLast && (
                                    <ArrowRightIcon aria-hidden="true" />
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
                <DialogClose
                    size="icon-sm"
                    className="absolute inset-e-3 top-3 rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                />
            </DialogContent>
        </Dialog>
    );
}
