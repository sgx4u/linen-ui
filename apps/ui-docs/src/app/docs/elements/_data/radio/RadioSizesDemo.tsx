"use client";

import { useState, type JSX } from "react";

import { Radio } from "@/components/ui/radio";

const sizes = [
    { size: "sm", label: "Small" },
    { size: "md", label: "Medium" },
    { size: "lg", label: "Large" },
    { size: "xl", label: "Extra large" },
] as const;

export function RadioSizesDemo(): JSX.Element {
    const [on, setOn] = useState({ sm: false, md: true, lg: false, xl: false });

    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            {sizes.map(({ size, label }) => (
                <Radio
                    key={size}
                    name={`radio-${size}-demo`}
                    value="on"
                    aria-label={label}
                    size={size}
                    checked={on[size]}
                    readOnly
                    onClick={() => {
                        setOn({ ...on, [size]: !on[size] });
                    }}
                />
            ))}
        </div>
    );
}
