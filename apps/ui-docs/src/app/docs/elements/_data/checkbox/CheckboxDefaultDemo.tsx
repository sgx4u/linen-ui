"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { Checkbox } from "@/components/ui/checkbox";

const steps = [
    "Install linen-ui",
    "Copy the theme to globals.css",
    "Add the first component",
    "Turn on dark mode",
];

export function CheckboxDefaultDemo(): JSX.Element {
    const [done, setDone] = useState(steps.slice(0, 2));

    return (
        <ul className="flex flex-col gap-2">
            {steps.map((step) => (
                <li
                    key={step}
                    className={cn(
                        "transition-colors",
                        done.includes(step) &&
                            "text-muted-foreground *:line-through",
                    )}
                >
                    <Checkbox
                        label={step}
                        checked={done.includes(step)}
                        onCheckedChange={(checked) =>
                            setDone(
                                checked
                                    ? [...done, step]
                                    : done.filter((one) => one !== step),
                            )
                        }
                    />
                </li>
            ))}
        </ul>
    );
}
