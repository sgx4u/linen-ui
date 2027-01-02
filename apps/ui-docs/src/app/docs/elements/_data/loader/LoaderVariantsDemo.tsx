import type { JSX } from "react";

import { Loader } from "@/components/ui/loader";

const VARIANTS = [
    { variant: "spin", name: "Spin" },
    { variant: "spokes", name: "Spokes" },
    { variant: "dots", name: "Dots" },
] as const;

export function LoaderVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-md grid-cols-3 gap-4">
            {VARIANTS.map(({ variant, name }) => (
                <div
                    key={variant}
                    className="flex flex-col items-center gap-1.5 rounded-xl bg-muted-accent p-4"
                >
                    <Loader variant={variant} className="size-10" />
                    <span className="text-sm text-muted-foreground">
                        {name}
                    </span>
                </div>
            ))}
        </div>
    );
}
