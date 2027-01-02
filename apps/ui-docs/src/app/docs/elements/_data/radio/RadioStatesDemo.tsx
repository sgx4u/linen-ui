"use client";

import { useState, type JSX } from "react";

import { Label } from "@/components/ui/label";
import { Radio } from "@/components/ui/radio";

const states = [
    { state: "none", label: "No state" },
    { state: "success", label: "Success" },
    { state: "warn", label: "Warning" },
    { state: "danger", label: "Danger" },
] as const;

export function RadioStatesDemo(): JSX.Element {
    const [on, setOn] = useState({
        none: true,
        success: true,
        warn: true,
        danger: true,
    });

    return (
        <div className="grid grid-cols-2 gap-4 mobile:flex">
            {states.map(({ state, label }) => (
                <Label key={state} className="flex items-center gap-1.5">
                    <Radio
                        name={`radio-${state}-demo`}
                        value="on"
                        state={state}
                        checked={on[state]}
                        readOnly
                        onClick={() => {
                            setOn({ ...on, [state]: !on[state] });
                        }}
                    />
                    {label}
                </Label>
            ))}
        </div>
    );
}
