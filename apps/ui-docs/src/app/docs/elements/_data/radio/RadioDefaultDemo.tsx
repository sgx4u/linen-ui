"use client";

import { useState, type JSX } from "react";

import { Radio } from "@/components/ui/radio";

export function RadioDefaultDemo(): JSX.Element {
    const [on, setOn] = useState(true);

    return (
        <Radio
            name="radio-demo"
            value="on"
            aria-label="Radio"
            checked={on}
            readOnly
            onClick={() => {
                setOn(!on);
            }}
        />
    );
}
