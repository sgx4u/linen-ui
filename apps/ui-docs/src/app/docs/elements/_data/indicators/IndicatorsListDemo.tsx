"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Indicators } from "@/components/ui/indicators";

const STEPS = [
    { name: "Give the page a title", isRequired: true },
    { name: "Describe every picture", isRequired: true },
    { name: "Add a cover", isRequired: false },
    { name: "Try the page with the keyboard", isRequired: true },
    { name: "Write a line for the release notes", isRequired: false },
];

export function IndicatorsListDemo(): JSX.Element {
    const [done, setDone] = useState<string[]>(["Give the page a title"]);
    const left = STEPS.filter(
        ({ name, isRequired }) => isRequired && !done.includes(name),
    ).length;

    return (
        <div className="w-full max-w-sm space-y-3">
            <p className="text-lg leading-6 font-semibold">
                Before you publish
            </p>
            <ul className="space-y-2">
                {STEPS.map(({ name, isRequired }) => (
                    <li key={name} className="flex items-center gap-1.5">
                        <Checkbox
                            label={name}
                            checked={done.includes(name)}
                            onCheckedChange={(checked) =>
                                setDone(
                                    checked === true
                                        ? [...done, name]
                                        : done.filter((one) => one !== name),
                                )
                            }
                        />
                        {isRequired && <Indicators label="required" />}
                    </li>
                ))}
            </ul>
            <div className="flex items-center gap-2">
                <Button disabled={left > 0}>Publish</Button>
                <p role="status" className="text-sm text-muted-foreground">
                    {left === 0
                        ? "Every required step is done."
                        : `${left} required ${left === 1 ? "step" : "steps"} left`}
                </p>
            </div>
        </div>
    );
}
