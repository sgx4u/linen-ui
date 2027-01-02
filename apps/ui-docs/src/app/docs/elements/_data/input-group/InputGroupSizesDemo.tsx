import type { JSX } from "react";
import { GlobeIcon } from "lucide-react";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const SIZES = [
    { size: "xs", icon: "size-3.5" },
    { size: "sm", icon: "size-4" },
    { size: "md", icon: "size-4" },
    { size: "lg", icon: "size-5" },
    { size: "xl", icon: "size-6" },
] as const;

export function InputGroupSizesDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm space-y-4">
            {SIZES.map(({ size, icon }) => (
                <InputGroup key={size} size={size}>
                    <InputGroupAddon>
                        <GlobeIcon className={icon} aria-hidden="true" />
                    </InputGroupAddon>
                    <InputGroupInput
                        name={`input-group-size-${size}`}
                        aria-label={`Website, size ${size}`}
                        placeholder="linen-ui.com"
                    />
                    <InputGroupAddon place="end">{size}</InputGroupAddon>
                </InputGroup>
            ))}
        </div>
    );
}
