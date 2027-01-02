"use client";

import {
    ArrowDownIcon,
    ArrowDownLeftIcon,
    ArrowDownRightIcon,
    ArrowUpIcon,
    ArrowUpLeftIcon,
    ArrowUpRightIcon,
    CircleIcon,
} from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Toaster,
    type ToasterPositionType,
    createToastQueue,
} from "@/components/ui/toast";

// An app has one Toaster. This one has messages of its own, so it can move.
const queue = createToastQueue();

const POSITIONS = [
    {
        value: "top-start",
        name: "Top left",
        icon: ArrowUpLeftIcon,
        className: "justify-self-start",
    },
    { value: "top-center", name: "Top center", icon: ArrowUpIcon },
    {
        value: "top-end",
        name: "Top right",
        icon: ArrowUpRightIcon,
        className: "justify-self-end",
    },
    {
        value: "center",
        name: "Center",
        icon: CircleIcon,
        className: "col-start-2",
    },
    {
        value: "bottom-start",
        name: "Bottom left",
        icon: ArrowDownLeftIcon,
        className: "col-start-1 justify-self-start",
    },
    { value: "bottom-center", name: "Bottom center", icon: ArrowDownIcon },
    {
        value: "bottom-end",
        name: "Bottom right",
        icon: ArrowDownRightIcon,
        className: "justify-self-end",
    },
] as const;

export function ToastPositionsDemo(): JSX.Element {
    const [position, setPosition] = useState<ToasterPositionType>("bottom-end");
    const current = POSITIONS.find(({ value }) => value === position);

    return (
        <div className="mx-auto grid w-full max-w-xs gap-3">
            <div className="grid aspect-video grid-cols-3 place-content-between justify-items-center rounded-xl border bg-muted-accent p-3">
                {POSITIONS.map(({ value, name, icon: PlaceIcon, ...item }) => (
                    <Button
                        key={value}
                        variant={value === position ? "primary" : "outline"}
                        size="icon"
                        aria-label={name}
                        aria-pressed={value === position}
                        className={
                            "className" in item ? item.className : undefined
                        }
                        onClick={() => {
                            setPosition(value);
                            queue.add({
                                title: name,
                                description: "The message is here now.",
                            });
                        }}
                    >
                        <PlaceIcon aria-hidden="true" />
                    </Button>
                ))}
            </div>
            <p className="text-center text-sm text-muted-foreground">
                {current?.name}
            </p>
            <Toaster
                queue={queue}
                position={position}
                label="Positioned notifications"
            />
        </div>
    );
}
