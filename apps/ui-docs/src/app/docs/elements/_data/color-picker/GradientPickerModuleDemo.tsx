"use client";

import { type JSX, useState } from "react";

import { type GradientType, gradientCss } from "@/components/ui/color-picker";
import { GradientPickerModule } from "@/components/ui/color-picker-module";

export function GradientPickerModuleDemo(): JSX.Element {
    const [gradient, setGradient] = useState<GradientType>({
        type: "linear",
        angle: 135,
        stops: [
            { color: "#4f46e5", position: 0 },
            { color: "#db2777", position: 55 },
            { color: "#fb923c", position: 100 },
        ],
    });

    return (
        <div className="flex w-full max-w-xl flex-col items-center gap-6 tablet:flex-row tablet:items-stretch tablet:justify-center">
            <GradientPickerModule
                label="Background"
                formatMenu
                value={gradient}
                onValueChange={setGradient}
            />
            <div
                style={{ background: gradientCss(gradient) }}
                className="min-h-40 w-72 rounded-xl tablet:w-auto tablet:flex-1"
            />
        </div>
    );
}
