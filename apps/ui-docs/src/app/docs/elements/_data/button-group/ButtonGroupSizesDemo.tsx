import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

const SIZES = [
    { size: "sm", label: "Small" },
    { size: "md", label: "Default" },
    { size: "lg", label: "Large" },
] as const;

export function ButtonGroupSizesDemo(): JSX.Element {
    return (
        <div className="flex flex-col items-center gap-4">
            {SIZES.map(({ size, label }) => (
                <ButtonGroup key={size} label={`${label} alignment`}>
                    <Button variant="outline" size={size}>
                        Left
                    </Button>
                    <Button variant="outline" size={size}>
                        Center
                    </Button>
                    <Button variant="outline" size={size}>
                        Right
                    </Button>
                </ButtonGroup>
            ))}
        </div>
    );
}
