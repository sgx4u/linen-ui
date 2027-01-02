"use client";

import { type JSX, useState } from "react";
import { FileTextIcon, PenLineIcon } from "lucide-react";

import { FloatingActionButton } from "@/components/ui/floating-action-button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toasts } from "@/components/ui/toast";
import { cn } from "linen-ui";

const GUIDES = [
    { title: "Installation", text: "Add the library to your project" },
    { title: "Styling", text: "Change the look with your own classes" },
    { title: "Dark mode", text: "Switch the theme of your app" },
    { title: "Forms", text: "Check what people type" },
    { title: "Icons", text: "Pick an icon for each action" },
    { title: "Keyboard", text: "Reach everything without a mouse" },
    { title: "Pictures", text: "Load them only when they are needed" },
    { title: "Right to left", text: "Turn the page around" },
];

export function FloatingActionButtonWordsDemo(): JSX.Element {
    const [isSmall, setIsSmall] = useState(false);

    return (
        <div className="w-full max-w-md transform-gpu overflow-hidden rounded-xl border">
            <ScrollArea
                label="Guides"
                className="h-80"
                onScroll={(event) =>
                    setIsSmall(event.currentTarget.scrollTop > 20)
                }
            >
                <ul className="divide-y pbe-20">
                    {GUIDES.map(({ title, text }) => (
                        <li key={title} className="flex gap-2 p-3">
                            <FileTextIcon
                                className="mbs-0.5 size-5 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-sm font-medium">{title}</p>
                                <p className="text-sm text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            </ScrollArea>
            {/* The words fold away while you read, and come back at the top. */}
            <FloatingActionButton
                aria-label="Write a guide"
                className="gap-0 px-4 text-base"
                onClick={() => {
                    toasts.add({
                        title: "New guide started",
                        status: "success",
                    });
                }}
            >
                <PenLineIcon className="size-6" aria-hidden="true" />
                <span
                    aria-hidden="true"
                    className={cn(
                        "grid transition-[grid-template-columns] duration-200 motion-reduce:transition-none",
                        isSmall ? "grid-cols-[0fr]" : "grid-cols-[1fr]",
                    )}
                >
                    <span className="overflow-hidden">
                        <span className="px-2">Write a guide</span>
                    </span>
                </span>
            </FloatingActionButton>
        </div>
    );
}
