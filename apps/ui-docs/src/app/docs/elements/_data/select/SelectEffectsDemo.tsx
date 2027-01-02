import type { JSX } from "react";

import { SelectModule } from "@/components/ui/select-module";

export function SelectEffectsDemo(): JSX.Element {
    return (
        <SelectModule
            aria-label="Element"
            placeholder="Choose an element"
            effects={["stagger"]}
            options={[
                "Accordion",
                "Avatar",
                "Badge",
                "Calendar",
                "Carousel",
                "Chart",
                "Drawer",
                "Popover",
                "Stepper",
                "Tooltip",
            ]}
            className="w-64"
        />
    );
}
