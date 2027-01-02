"use client";

import { type JSX, useState } from "react";

import { Checkpoint } from "@/components/ui/checkpoint";

const points = [
    { label: "First draft", time: "10:24" },
    { label: "New colors", time: "10:31" },
    { label: "Dark mode", time: "10:46" },
];

export function CheckpointDefaultDemo(): JSX.Element {
    const [current, setCurrent] = useState("Dark mode");

    return (
        <div className="flex w-full max-w-md flex-col gap-4">
            {points.map(({ label, time }) => (
                <Checkpoint
                    key={label}
                    label={label}
                    description={label === current ? "You are here" : time}
                    current={label === current}
                    onRestore={() => setCurrent(label)}
                />
            ))}
        </div>
    );
}
