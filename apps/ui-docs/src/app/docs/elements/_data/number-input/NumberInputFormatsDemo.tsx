import type { JSX } from "react";

import { NumberInput } from "@/components/ui/number-input";

export function NumberInputFormatsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl gap-4 mobile:grid-cols-3">
            <NumberInput
                label="Price"
                defaultValue={24}
                min={0}
                step={0.5}
                format={{ style: "currency", currency: "USD" }}
            />
            <NumberInput
                label="Opacity"
                defaultValue={0.8}
                min={0}
                max={1}
                step={0.05}
                format={{ style: "percent" }}
            />
            <NumberInput
                label="Distance"
                defaultValue={1250}
                min={0}
                step={10}
                locale="de"
                format={{ style: "unit", unit: "meter" }}
            />
        </div>
    );
}
