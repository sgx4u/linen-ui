import type { JSX } from "react";

import { SelectionAreaModule } from "@/components/ui/selection-area-module";

export function SelectionAreaModuleDemo(): JSX.Element {
    return (
        <SelectionAreaModule
            label="Components to add"
            name="component"
            options={["Button", "Card", "Dialog", "Input", "Select", "Tabs"]}
            defaultValue={["Card", "Dialog"]}
            className="grid w-full max-w-md grid-cols-2 gap-4 p-6 tablet:grid-cols-3"
        />
    );
}
