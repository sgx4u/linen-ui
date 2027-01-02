"use client";

import { LayersIcon, XIcon } from "lucide-react";
import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { type ToastInputType, toasts } from "@/components/ui/toast";

const MESSAGES: readonly ToastInputType[] = [
    { title: "Button added", status: "success" },
    {
        title: "Dialog added",
        description: "Its close button came with it.",
        status: "success",
    },
    {
        title: "You changed the card file",
        description: "It was left as it is.",
        status: "warn",
    },
    {
        title: "Everything is up to date",
        description: "Point at the messages to open the pile.",
        status: "info",
    },
];

export function ToastStackDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap justify-center gap-2">
            <Button
                onClick={() => {
                    MESSAGES.forEach((message, index) => {
                        setTimeout(() => {
                            toasts.add({ ...message, duration: 8000 });
                        }, index * 400);
                    });
                }}
            >
                <LayersIcon aria-hidden="true" />
                Show four
            </Button>
            <Button
                variant="outline"
                onClick={() => {
                    for (const { id } of toasts.list()) toasts.close(id);
                }}
            >
                <XIcon aria-hidden="true" />
                Close all
            </Button>
        </div>
    );
}
