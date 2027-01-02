"use client";

import { type JSX, useState } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Typeset } from "@/components/ui/typeset";

const CHOICES = [
    { label: "Size", name: "size", values: ["xs", "sm", "md", "lg", "xl"] },
    { label: "Lines", name: "leading", values: ["tight", "normal", "loose"] },
    { label: "Space", name: "flow", values: ["xs", "sm", "md", "lg", "xl"] },
] as const;

type LookType = {
    size: "xs" | "sm" | "md" | "lg" | "xl";
    leading: "tight" | "normal" | "loose";
    flow: "xs" | "sm" | "md" | "lg" | "xl";
};

export function TypesetSizesDemo(): JSX.Element {
    const [look, setLook] = useState<LookType>({
        size: "md",
        leading: "normal",
        flow: "md",
    });

    return (
        <div className="flex w-full max-w-lg flex-col gap-6">
            <div className="flex flex-wrap gap-4">
                {CHOICES.map(({ label, name, values }) => (
                    <div key={name} className="grid gap-1.5">
                        <span className="text-xs text-muted-foreground">
                            {label}
                        </span>
                        <ToggleGroup
                            label={label}
                            size="sm"
                            value={[look[name]]}
                            onValueChange={([value]) => {
                                if (value !== undefined)
                                    setLook({ ...look, [name]: value });
                            }}
                        >
                            {values.map((value) => (
                                <ToggleGroupItem key={value} value={value}>
                                    {value}
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                    </div>
                ))}
            </div>
            <Typeset {...look} className="min-h-96 border-t pt-6">
                <h2>One look for every word</h2>
                <p>
                    Every size inside follows one number, so the headings, the
                    code and the space grow and shrink together.
                </p>
                <ul>
                    <li>Small for a side panel</li>
                    <li>Medium for a page of docs</li>
                    <li>Large for an article to read slowly</li>
                </ul>
                <p>
                    Change one and the rest of the <code>Typeset</code> keeps
                    its rhythm.
                </p>
            </Typeset>
        </div>
    );
}
