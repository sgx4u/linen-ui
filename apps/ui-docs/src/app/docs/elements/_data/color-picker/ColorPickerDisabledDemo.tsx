import type { JSX } from "react";

import { ColorPickerModule } from "@/components/ui/color-picker-module";

export function ColorPickerDisabledDemo(): JSX.Element {
    return (
        <div className="flex items-center justify-center">
            <ColorPickerModule
                label="Color of the default theme"
                disabled
                defaultValue="#27272a"
                className="w-72"
            />
        </div>
    );
}
