import type { JSX } from "react";

import { RadioGroup } from "@/components/ui/radio-group";

export function RadioGroupOptionsDemo(): JSX.Element {
    return (
        <div>
            <RadioGroup
                label="Element"
                defaultValue="Button"
                options={["Button", "Card", "Dialog"]}
            />
        </div>
    );
}
