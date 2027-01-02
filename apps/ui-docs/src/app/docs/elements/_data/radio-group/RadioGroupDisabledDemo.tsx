import type { JSX } from "react";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function RadioGroupDisabledDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-start justify-center gap-6">
            <div>
                <RadioGroup label="Item disabled" defaultValue="npm">
                    <RadioGroupItem value="npm">npm</RadioGroupItem>
                    <RadioGroupItem value="yarn" disabled>
                        Yarn
                    </RadioGroupItem>
                    <RadioGroupItem value="pnpm">pnpm</RadioGroupItem>
                </RadioGroup>
            </div>
            <div>
                <RadioGroup label="Group disabled" defaultValue="npm" disabled>
                    <RadioGroupItem value="npm">npm</RadioGroupItem>
                    <RadioGroupItem value="yarn">Yarn</RadioGroupItem>
                </RadioGroup>
            </div>
        </div>
    );
}
