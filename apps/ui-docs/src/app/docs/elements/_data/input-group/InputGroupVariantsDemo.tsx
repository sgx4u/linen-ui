import type { JSX } from "react";
import { SearchIcon } from "lucide-react";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const VARIANTS = ["outline", "border", "filled", "ghost"] as const;

export function InputGroupVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {VARIANTS.map((variant) => (
                <div key={variant} className="space-y-1.5">
                    <p className="text-sm font-medium">{variant}</p>
                    <InputGroup variant={variant}>
                        <InputGroupAddon>
                            <SearchIcon className="size-4" aria-hidden="true" />
                        </InputGroupAddon>
                        <InputGroupInput
                            name={`input-group-${variant}`}
                            aria-label={`Search, ${variant}`}
                            placeholder="Search the guides"
                        />
                    </InputGroup>
                </div>
            ))}
        </div>
    );
}
