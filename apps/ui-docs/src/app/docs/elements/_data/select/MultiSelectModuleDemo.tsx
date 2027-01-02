import type { JSX } from "react";

import { MultiSelectModule } from "@/components/ui/select-module";

export function MultiSelectModuleDemo(): JSX.Element {
    return (
        <div className="w-full max-w-64">
            <MultiSelectModule
                label="Components"
                placeholder="Select components"
                defaultValue={["Button", "Card"]}
                options={["Button", "Card", "Dialog", "Input", "Tabs"]}
            />
        </div>
    );
}
