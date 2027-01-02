import type { JSX } from "react";

import { Input } from "@/components/ui/input";

const VARIANTS = [
    { variant: "outline", use: "In a form" },
    { variant: "border", use: "In a small space, without a ring" },
    { variant: "filled", use: "In a toolbar or a filter" },
    { variant: "ghost", use: "In a table or a title" },
] as const;

export function InputVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {VARIANTS.map(({ variant, use }) => (
                <div key={variant} className="space-y-1.5">
                    <Input
                        label={variant}
                        name={`input-variant-${variant}`}
                        variant={variant}
                        placeholder="Name of the page"
                        aria-describedby={`input-variant-${variant}-use`}
                    />
                    <p
                        id={`input-variant-${variant}-use`}
                        className="text-sm text-muted-foreground"
                    >
                        {use}
                    </p>
                </div>
            ))}
        </div>
    );
}
