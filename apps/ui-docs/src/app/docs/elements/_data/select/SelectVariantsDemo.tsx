import type { JSX } from "react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from "@/components/ui/select";

const VARIANTS = [
    { variant: "outline", name: "Outline" },
    { variant: "filled", name: "Filled" },
    { variant: "ghost", name: "Ghost" },
] as const;

export function SelectVariantsDemo(): JSX.Element {
    return (
        <div className="flex w-full flex-col items-center justify-center gap-4 tablet:flex-row">
            {VARIANTS.map(({ variant, name }) => (
                <Select key={variant} placeholder={name}>
                    <SelectTrigger
                        variant={variant}
                        aria-label={`Radius, ${name}`}
                        className="w-44"
                    />
                    <SelectContent aria-label="Radius">
                        <SelectItem value="small">Small</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                </Select>
            ))}
        </div>
    );
}
