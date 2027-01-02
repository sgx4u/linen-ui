import type { JSX } from "react";

import { Input } from "@/components/ui/input";

const STATES = [
    {
        state: "none",
        label: "Page title",
        value: "First steps",
        text: "Shown in the browser tab.",
        color: "text-muted-foreground",
    },
    {
        state: "success",
        label: "Project name",
        value: "my-docs-site",
        text: "This name is free.",
        color: "text-success-dark",
    },
    {
        state: "warn",
        label: "Short text",
        value: "Everything you need to know to start",
        text: "Long. A phone may cut it off.",
        color: "text-warn-dark",
    },
    {
        state: "danger",
        label: "Address",
        value: "First Steps!",
        text: "Use small letters and dashes.",
        color: "text-danger-dark",
    },
] as const;

export function InputStatesDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {STATES.map(({ state, label, value, text, color }) => (
                <div key={state} className="space-y-1.5">
                    <Input
                        label={label}
                        name={`input-state-${state}`}
                        state={state}
                        defaultValue={value}
                        aria-describedby={`input-state-${state}-text`}
                    />
                    <p
                        id={`input-state-${state}-text`}
                        className={`text-sm ${color}`}
                    >
                        {text}
                    </p>
                </div>
            ))}
        </div>
    );
}
