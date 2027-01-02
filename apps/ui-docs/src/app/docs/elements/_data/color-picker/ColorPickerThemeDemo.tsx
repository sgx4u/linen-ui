"use client";

import { type CSSProperties, type JSX, useState } from "react";
import { getMostReadableColor } from "@sgx4u/color";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ColorFields } from "@/components/ui/color-picker";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";

const SWATCHES = [
    { color: "#7c3aed", label: "Violet" },
    { color: "#2563eb", label: "Blue" },
    { color: "#0d9488", label: "Teal" },
    { color: "#65a30d", label: "Lime" },
    { color: "#f59e0b", label: "Amber" },
    { color: "#e11d48", label: "Rose" },
];

export function ColorPickerThemeDemo(): JSX.Element {
    const [color, setColor] = useState("#7c3aed");

    // Every element inside takes its main color from these two variables.
    const theme = {
        "--primary": color,
        "--primary-foreground": getMostReadableColor({
            background: color,
            candidates: ["#ffffff", "#18181b"],
        }),
    } as CSSProperties;

    return (
        <div className="flex w-full max-w-xl flex-col items-center gap-6 tablet:flex-row tablet:justify-center">
            <ColorFields
                value={color}
                onValueChange={setColor}
                swatches={SWATCHES}
            />
            <div
                style={theme}
                className="flex w-full max-w-72 flex-col gap-3 rounded-xl border p-6"
            >
                <div className="flex items-center justify-between gap-2">
                    <Text variant="subtitle">Your theme</Text>
                    <Badge>Preview</Badge>
                </div>
                <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-sm">
                        <span>Pages styled</span>
                        <span>16 of 25</span>
                    </div>
                    <Progress label="Pages styled" value={64} />
                </div>
                <Switch label="Use it in dark mode" defaultChecked />
                <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                        Save theme
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                        Copy CSS
                    </Button>
                </div>
            </div>
        </div>
    );
}
