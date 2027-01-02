"use client";

import {
    BellIcon,
    CircleCheckIcon,
    InfoIcon,
    LoaderCircleIcon,
    OctagonXIcon,
    TriangleAlertIcon,
} from "lucide-react";
import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { toasts } from "@/components/ui/toast";

const MESSAGES = [
    {
        name: "Default",
        status: "neutral",
        icon: BellIcon,
        color: "text-muted-foreground",
        title: "Preview refreshed",
        description: "It shows your last change.",
    },
    {
        name: "Info",
        status: "info",
        icon: InfoIcon,
        color: "text-primary",
        title: "A new version is out",
        description: "Read the changelog before you update.",
    },
    {
        name: "Success",
        status: "success",
        icon: CircleCheckIcon,
        color: "text-success-dark",
        title: "Element added",
        description: "The file is in your project now.",
    },
    {
        name: "Warn",
        status: "warn",
        icon: TriangleAlertIcon,
        color: "text-warn-dark",
        title: "You changed this file",
        description: "An update would replace your edits.",
    },
    {
        name: "Danger",
        status: "danger",
        icon: OctagonXIcon,
        color: "text-danger-dark",
        title: "Update failed",
        description: "Check your connection and try again.",
    },
    {
        name: "Pending",
        status: "pending",
        icon: LoaderCircleIcon,
        color: "text-muted-foreground",
        title: "Copying files",
        description: "This takes a few seconds.",
        // A pending message stays until it is changed or closed.
        duration: 4000,
    },
] as const;

export function ToastVariantsDemo(): JSX.Element {
    return (
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2 mobile:grid-cols-3">
            {MESSAGES.map(({ name, icon: StatusIcon, color, ...message }) => (
                <Button
                    key={name}
                    variant="outline"
                    onClick={() => {
                        toasts.add(message);
                    }}
                >
                    <StatusIcon aria-hidden="true" className={color} />
                    {name}
                </Button>
            ))}
        </div>
    );
}
