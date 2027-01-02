import type { JSX } from "react";

import { SortableModule } from "@/components/ui/sortable-module";

export function SortableModuleDemo(): JSX.Element {
    return (
        <SortableModule
            label="Sections of this docs page"
            name="section"
            options={["Introduction", "Installation", "Styling", "Commands"]}
            className="w-full max-w-sm"
        />
    );
}
