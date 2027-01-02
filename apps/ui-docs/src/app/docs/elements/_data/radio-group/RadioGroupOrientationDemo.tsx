import type { JSX } from "react";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function RadioGroupOrientationDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-start justify-center gap-6">
            <div>
                <RadioGroup
                    label="Vertical"
                    name="layout-vertical"
                    defaultValue="compact"
                    orientation="vertical"
                >
                    <RadioGroupItem value="compact">Compact</RadioGroupItem>
                    <RadioGroupItem value="comfortable">
                        Comfortable
                    </RadioGroupItem>
                    <RadioGroupItem value="spacious">Spacious</RadioGroupItem>
                </RadioGroup>
            </div>
            <div>
                <RadioGroup
                    label="Horizontal"
                    name="layout-horizontal"
                    defaultValue="compact"
                    orientation="horizontal"
                >
                    <RadioGroupItem value="compact">Compact</RadioGroupItem>
                    <RadioGroupItem value="comfortable">
                        Comfortable
                    </RadioGroupItem>
                    <RadioGroupItem value="spacious">Spacious</RadioGroupItem>
                </RadioGroup>
            </div>
        </div>
    );
}
