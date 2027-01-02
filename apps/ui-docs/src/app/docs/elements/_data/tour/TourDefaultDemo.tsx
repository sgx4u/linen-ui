"use client";

import {
    CompassIcon,
    ImagesIcon,
    PanelsTopLeftIcon,
    RocketIcon,
    UsersIcon,
} from "lucide-react";
import { type JSX, type ReactNode, useState } from "react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import {
    Tour,
    TourActions,
    TourBody,
    TourContent,
    TourDescription,
    TourNext,
    TourPrevious,
    TourProgress,
    TourSkip,
    TourTitle,
    type TourStepType,
} from "@/components/ui/tour";
import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const PICTURES = [
    {
        file: 28,
        name: "Butterfly on marigolds",
        alt: "A butterfly on orange marigolds",
    },
    { file: 21, name: "Pink trumpet flower", alt: "Pink trumpet flower" },
    { file: 110, name: "Robot hand", alt: "Robot hand" },
    {
        file: 131,
        name: "City lights in the rain",
        alt: "City lights through a wet window",
    },
];

/** Draws the title of a stop with its icon. */
function titleOf(icon: ReactNode, words: string): JSX.Element {
    return (
        <span className="flex items-center gap-2">
            <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-md bg-muted-accent [&_svg]:size-4"
            >
                {icon}
            </span>
            {words}
        </span>
    );
}

const STEPS: readonly TourStepType[] = [
    {
        target: "#tour-demo-page",
        title: titleOf(<PanelsTopLeftIcon />, "Your page"),
        content: "Everything you change shows up here right away.",
        side: "bottom",
    },
    {
        target: "#tour-demo-pictures",
        title: titleOf(<ImagesIcon />, "Pictures"),
        content: "Choose one now. The page works during the tour.",
        side: "top",
    },
    {
        target: "#tour-demo-team",
        title: titleOf(<UsersIcon />, "Your team"),
        content: "The people who can edit this page with you.",
        side: "bottom",
    },
    {
        target: "#tour-demo-publish",
        title: titleOf(<RocketIcon />, "Publish"),
        content: "When the page is ready, this button puts it online.",
        side: "bottom",
    },
];

export function TourDefaultDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState(0);
    const [file, setFile] = useState(28);
    const picture = PICTURES.find((item) => item.file === file);

    return (
        <div className="mx-auto grid w-full max-w-lg justify-items-center gap-3">
            <div className="w-full overflow-hidden rounded-xl border">
                <div className="flex items-center gap-2 border-b p-3">
                    <p className="flex-1 text-sm font-medium">Gallery</p>
                    <div id="tour-demo-team" className="flex -space-x-2">
                        <AvatarModule
                            name="Theme Designer"
                            src={IMAGES.USER[0]}
                            size="sm"
                        />
                        <AvatarModule
                            name="Page Builder"
                            src={IMAGES.USER[1]}
                            size="sm"
                        />
                    </div>
                    <Button id="tour-demo-publish" size="sm">
                        Publish
                    </Button>
                </div>
                <div className="grid gap-3 p-3">
                    <img
                        id="tour-demo-page"
                        src={`${URLS.IMAGE_URLS.NATURE}/${String(file)}.webp`}
                        alt={picture?.alt}
                        className="aspect-video w-full rounded-md object-cover"
                    />
                    <div
                        id="tour-demo-pictures"
                        className="grid grid-cols-4 gap-2"
                    >
                        {PICTURES.map((item) => (
                            <button
                                key={item.file}
                                type="button"
                                aria-label={item.name}
                                aria-pressed={item.file === file}
                                className={cn(
                                    "cursor-pointer overflow-hidden rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary",
                                    item.file === file &&
                                        "ring-2 ring-primary ring-offset-2 ring-offset-background",
                                )}
                                onClick={() => {
                                    setFile(item.file);
                                }}
                            >
                                <img
                                    src={`${URLS.IMAGE_URLS.NATURE}/${String(item.file)}.webp`}
                                    alt=""
                                    className="aspect-video w-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <Button
                variant="outline"
                onClick={() => {
                    setStep(0);
                    setOpen(true);
                }}
            >
                <CompassIcon aria-hidden="true" />
                Start the tour
            </Button>

            <Tour
                steps={STEPS}
                open={open}
                onOpenChange={setOpen}
                step={step}
                onStepChange={setStep}
            >
                <TourContent>
                    <TourBody>
                        <TourTitle />
                        <TourDescription />
                        <TourProgress className="mt-3">
                            <span className="sr-only">
                                Stop {step + 1} of {STEPS.length}
                            </span>
                            <span aria-hidden="true" className="flex gap-1">
                                {STEPS.map(({ target }, index) => (
                                    <span
                                        key={target}
                                        className={cn(
                                            "h-1 flex-1 rounded-full bg-muted transition-colors",
                                            index <= step && "bg-primary",
                                        )}
                                    />
                                ))}
                            </span>
                        </TourProgress>
                    </TourBody>
                    <TourActions>
                        <TourNext />
                        <TourPrevious />
                        <TourSkip />
                    </TourActions>
                </TourContent>
            </Tour>
        </div>
    );
}
