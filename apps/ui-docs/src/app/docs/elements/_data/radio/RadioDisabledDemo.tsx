import type { JSX } from "react";

import { Label } from "@/components/ui/label";
import { Radio } from "@/components/ui/radio";

export function RadioDisabledDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            <Label className="flex items-center gap-1.5">
                <Radio
                    name="radio-disabled-demo"
                    value="on"
                    disabled
                    defaultChecked
                />
                On
            </Label>
            <Label className="flex items-center gap-1.5">
                <Radio name="radio-disabled-demo" value="off" disabled />
                Off
            </Label>
        </div>
    );
}
