import type { JSX } from "react";

import { Loader } from "@/components/ui/loader";

const TEXTS = [
    { text: "Small text", className: "text-xs" },
    { text: "Normal text", className: "text-base" },
    { text: "Large text", className: "text-2xl font-semibold" },
];

const COLORS = [
    { name: "primary", className: "text-primary" },
    { name: "muted", className: "text-muted-foreground" },
    { name: "success", className: "text-success-dark" },
    { name: "warn", className: "text-warn-dark" },
    { name: "danger", className: "text-danger-dark" },
];

export function LoaderSizesDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-md flex-col gap-6">
            <div className="flex flex-col gap-2">
                {TEXTS.map(({ text, className }) => (
                    <p key={text} className={className}>
                        <span className="flex items-center gap-[0.5em]">
                            <Loader label={`${text}, loading`} />
                            {text}
                        </span>
                    </p>
                ))}
            </div>
            <div className="grid grid-cols-5 gap-4">
                {COLORS.map(({ name, className }) => (
                    <div
                        key={name}
                        className="flex flex-col items-center gap-1.5"
                    >
                        <Loader className={`size-8 ${className}`} />
                        <span className="text-xs text-muted-foreground">
                            {name}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
