import type { JSX } from "react";

import { ColorPickerModule } from "@/components/ui/color-picker-module";

export function ColorPickerVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-lg grid-cols-1 gap-4 mobile:grid-cols-2">
            <ColorPickerModule
                label="Solid"
                defaultValue="#22c55e"
                className="w-full"
            />
            <ColorPickerModule
                label="With alpha"
                alpha
                format="rgb"
                formatMenu
                defaultValue="rgb(14 165 233 / 0.5)"
                className="w-full"
            />
            <ColorPickerModule
                label="Gradient"
                mode="gradient"
                formatMenu
                defaultValue="linear-gradient(90deg, #6366f1 0%, #ec4899 100%)"
                className="w-full"
            />
            <ColorPickerModule
                label="Solid or gradient"
                mode="both"
                formatMenu
                defaultValue="#f97316"
                className="w-full"
            />
        </div>
    );
}
