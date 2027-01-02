import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";

const VARIANTS = [
    { variant: "primary", text: "Adding files" },
    { variant: "secondary", text: "Building the theme" },
    { variant: "success", text: "All checks passed" },
    { variant: "warn", text: "Almost out of space" },
    { variant: "danger", text: "Stopped by an error" },
] as const;

export function ProgressVariantsDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-xs flex-col gap-4 text-sm">
            {VARIANTS.map(({ variant, text }) => (
                <div key={variant} className="space-y-1.5">
                    <p>{text}</p>
                    <Progress
                        value={variant === "success" ? 100 : 70}
                        variant={variant}
                        label={text}
                    />
                </div>
            ))}
            <div className="space-y-1.5">
                <p>Looking for updates…</p>
                <Progress indeterminate label="Looking for updates" />
            </div>
        </div>
    );
}
