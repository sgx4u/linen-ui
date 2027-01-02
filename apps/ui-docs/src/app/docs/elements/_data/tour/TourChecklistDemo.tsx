"use client";

import {
    CircleCheckIcon,
    CircleIcon,
    LinkIcon,
    PaletteIcon,
    TypeIcon,
} from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { TourModule, type TourStepType } from "@/components/ui/tour-module";

const TOOLS = [
    {
        id: "tour-list-colors",
        name: "Colors",
        icon: PaletteIcon,
        question: "Where do I change a color?",
        text: "This button opens every color of your theme.",
    },
    {
        id: "tour-list-fonts",
        name: "Fonts",
        icon: TypeIcon,
        question: "How do I choose a font?",
        text: "One font for titles and one for text, both in here.",
    },
    {
        id: "tour-list-share",
        name: "Share",
        icon: LinkIcon,
        question: "Can I show it to someone?",
        text: "Yes, this button makes a link to your page.",
    },
];

const STEPS: readonly TourStepType[] = TOOLS.map(({ id, name, text }) => ({
    target: `#${id}`,
    title: name,
    content: text,
    side: "top",
}));

export function TourChecklistDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState(0);
    const [seen, setSeen] = useState<readonly number[]>([]);

    /** Goes to a stop and keeps that it was seen. */
    function goTo(next: number): void {
        setStep(next);
        if (!seen.includes(next)) setSeen([...seen, next]);
    }

    return (
        <div className="mx-auto grid w-full max-w-md gap-3">
            <div className="mx-auto flex gap-1 rounded-xl border p-1 [--button-corner:calc(var(--radius-xl)-5px)]">
                {TOOLS.map(({ id, name, icon: ToolIcon }) => (
                    <Button
                        key={id}
                        id={id}
                        variant="ghost"
                        size="icon"
                        aria-label={name}
                    >
                        <ToolIcon aria-hidden="true" />
                    </Button>
                ))}
            </div>
            <ul className="divide-y divide-border">
                {TOOLS.map(({ id, question }, index) => {
                    const isSeen = seen.includes(index);
                    const StateIcon = isSeen ? CircleCheckIcon : CircleIcon;

                    return (
                        <li
                            key={id}
                            className="flex items-center gap-2 py-2 text-sm"
                        >
                            <StateIcon
                                aria-hidden="true"
                                className={
                                    isSeen
                                        ? "size-5 shrink-0 text-success-dark"
                                        : "size-5 shrink-0 text-muted-foreground"
                                }
                            />
                            <span className="flex-1">
                                {question}
                                {isSeen && (
                                    <span className="sr-only"> Seen</span>
                                )}
                            </span>
                            <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Show me: ${question}`}
                                onClick={() => {
                                    goTo(index);
                                    setOpen(true);
                                }}
                            >
                                Show me
                            </Button>
                        </li>
                    );
                })}
            </ul>

            <TourModule
                steps={STEPS}
                open={open}
                onOpenChange={setOpen}
                step={step}
                onStepChange={goTo}
            />
        </div>
    );
}
