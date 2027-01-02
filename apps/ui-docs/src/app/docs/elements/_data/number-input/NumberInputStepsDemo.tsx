import type { JSX } from "react";

import { NumberInput } from "@/components/ui/number-input";

export function NumberInputStepsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-md gap-4 mobile:grid-cols-2">
            <NumberInput
                label="Line height"
                defaultValue={1.5}
                min={1}
                max={3}
                step={0.1}
                largeStep={0.5}
            />
            <NumberInput
                label="Spacing in rem"
                defaultValue={1}
                min={0}
                max={8}
                step={0.25}
                largeStep={1}
            />
        </div>
    );
}
