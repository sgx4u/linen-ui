import type { JSX } from "react";

import { ColorPickerModule } from "@/components/ui/color-picker-module";

export function ColorPickerModuleDemo(): JSX.Element {
    return (
        <div className="flex items-center justify-center">
            <ColorPickerModule
                name="color-picker-module-demo"
                label="Primary color"
                mode="both"
                alpha
                formatMenu
                className="w-72"
                defaultValue="#7c3aed"
                swatches={[
                    { color: "#7c3aed", label: "Violet" },
                    { color: "#2563eb", label: "Blue" },
                    { color: "#059669", label: "Green" },
                    { color: "#f59e0b", label: "Amber" },
                    { color: "#dc2626", label: "Red" },
                ]}
            />
        </div>
    );
}
