import type { JSX } from "react";

import { NumberInput } from "@/components/ui/number-input";

export function NumberInputControlsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl gap-4 mobile:grid-cols-3">
            <NumberInput label="Stacked" defaultValue={12} />
            <NumberInput label="Split" defaultValue={12} controls="split" />
            <NumberInput label="None" defaultValue={12} controls="none" />
        </div>
    );
}
