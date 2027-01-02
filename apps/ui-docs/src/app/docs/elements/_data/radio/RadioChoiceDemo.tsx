import type { JSX } from "react";

import { Label } from "@/components/ui/label";
import { Radio } from "@/components/ui/radio";

const MANAGERS = ["pnpm", "npm", "yarn", "bun"];

export function RadioChoiceDemo(): JSX.Element {
    return (
        <fieldset>
            <legend className="mbe-1.5 text-sm font-medium">
                Package manager
            </legend>
            {/* Radios with the same name are one choice. */}
            <div className="grid grid-cols-2 gap-4 mobile:flex">
                {MANAGERS.map((manager) => (
                    <Label
                        key={manager}
                        className="flex cursor-pointer items-center gap-1.5 font-normal"
                    >
                        <Radio
                            name="package-manager"
                            value={manager}
                            defaultChecked={manager === "pnpm"}
                        />
                        {manager}
                    </Label>
                ))}
            </div>
        </fieldset>
    );
}
