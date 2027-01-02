"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { type JSX, useState } from "react";

import { ToggleGroup } from "@/components/ui/toggle-group";

const ELEMENTS = [
    { name: "Checkbox", topic: "Forms", href: "/docs/elements/checkbox" },
    { name: "Dialog", topic: "Layers", href: "/docs/elements/dialog" },
    { name: "Grid", topic: "Layout", href: "/docs/elements/grid" },
    { name: "Slider", topic: "Forms", href: "/docs/elements/slider" },
    { name: "Stack", topic: "Layout", href: "/docs/elements/stack" },
    { name: "Tooltip", topic: "Layers", href: "/docs/elements/tooltip" },
];

export function ToggleGroupOptionsDemo(): JSX.Element {
    const [topic, setTopic] = useState("All");
    const elements = ELEMENTS.filter(
        (element) => topic === "All" || element.topic === topic,
    );

    return (
        <div className="mx-auto grid w-full max-w-md gap-3">
            <ToggleGroup
                label="Topic"
                size="sm"
                options={["All", "Forms", "Layers", "Layout"]}
                value={[topic]}
                onValueChange={([next]) => {
                    // Pressing the chosen topic again shows all of them.
                    setTopic(next ?? "All");
                }}
                className="mx-auto"
            />
            <ul className="grid min-h-40 content-start gap-4 mobile:min-h-35 mobile:grid-cols-2">
                {elements.map((element) => (
                    <li key={element.name}>
                        <Link
                            href={element.href}
                            className="flex items-center gap-2 rounded-md bg-muted-accent px-3 py-2 text-sm hover:bg-muted-light"
                        >
                            <span className="font-medium">{element.name}</span>
                            <span className="text-xs text-muted-foreground">
                                {element.topic}
                            </span>
                            <ArrowRightIcon
                                aria-hidden="true"
                                className="ms-auto size-4 text-muted-foreground"
                            />
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
