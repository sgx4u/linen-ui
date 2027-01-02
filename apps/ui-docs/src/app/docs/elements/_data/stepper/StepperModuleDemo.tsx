import type { JSX } from "react";
import { PaletteIcon, RocketIcon, SearchIcon } from "lucide-react";

import { StepperModule } from "@/components/ui/stepper-module";

export function StepperModuleDemo(): JSX.Element {
    return (
        <StepperModule
            interactive
            defaultValue={1}
            className="max-w-2xl"
            items={[
                {
                    title: "Find",
                    content: "Pick one",
                    icon: <SearchIcon className="size-4" aria-hidden="true" />,
                },
                {
                    title: "Style",
                    content: "Add colors",
                    icon: <PaletteIcon className="size-4" aria-hidden="true" />,
                },
                {
                    title: "Ship",
                    content: "Go live",
                    icon: <RocketIcon className="size-4" aria-hidden="true" />,
                },
            ]}
        />
    );
}
