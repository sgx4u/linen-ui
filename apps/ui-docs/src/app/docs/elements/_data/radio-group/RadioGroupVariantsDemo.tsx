import type { JSX } from "react";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function RadioGroupVariantsDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-6">
            <RadioGroup
                label="List"
                labelHidden
                defaultValue="list"
                variant="list"
            >
                <RadioGroupItem value="list">List</RadioGroupItem>
                <RadioGroupItem value="card">Card</RadioGroupItem>
            </RadioGroup>
            <RadioGroup
                label="Card"
                labelHidden
                size="sm"
                defaultValue="card"
                variant="card"
            >
                <RadioGroupItem value="list">List</RadioGroupItem>
                <RadioGroupItem value="card">Card</RadioGroupItem>
            </RadioGroup>
        </div>
    );
}
