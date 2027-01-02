import type { JSX } from "react";
import { BlocksIcon, CodeIcon, PaletteIcon } from "lucide-react";

import { SelectModule } from "@/components/ui/select-module";

export function SelectModuleDemo(): JSX.Element {
    return (
        <div className="w-full max-w-64">
            <SelectModule
                label="Your role"
                placeholder="Select a role"
                options={[
                    {
                        value: "designer",
                        label: "Theme Designer",
                        description: "Changes colors and fonts",
                        icon: <PaletteIcon className="size-4" />,
                    },
                    {
                        value: "builder",
                        label: "Page Builder",
                        description: "Puts elements together",
                        icon: <BlocksIcon className="size-4" />,
                    },
                    {
                        value: "reviewer",
                        label: "Code Reviewer",
                        description: "Reads every change",
                        icon: <CodeIcon className="size-4" />,
                    },
                ]}
            />
        </div>
    );
}
