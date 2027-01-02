"use client";

import { type JSX, useState } from "react";
import { FlagIcon, GitCommitVerticalIcon, SaveIcon } from "lucide-react";

import { Checkpoint } from "@/components/ui/checkpoint";

const points = [
    { label: "v1.0.0", restoreLabel: "Go back", icon: <FlagIcon /> },
    { label: "Saved by you", restoreLabel: "Open", icon: <SaveIcon /> },
    {
        label: "Add the Dialog",
        restoreLabel: "Undo to here",
        icon: <GitCommitVerticalIcon />,
    },
    { label: "No icon", restoreLabel: "Restore", icon: null },
];

export function CheckpointIconsDemo(): JSX.Element {
    const [current, setCurrent] = useState("");

    return (
        <div className="flex w-full max-w-md flex-col gap-4">
            {points.map((point) => (
                <Checkpoint
                    key={point.label}
                    {...point}
                    current={point.label === current}
                    onRestore={() => setCurrent(point.label)}
                />
            ))}
        </div>
    );
}
