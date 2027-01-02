import type { JSX } from "react";

import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

const VARIANTS = ["plain", "filled"] as const;
const SIZES = [
    { size: "sm", name: "Small" },
    { size: "md", name: "Medium" },
    { size: "lg", name: "Large" },
] as const;

export function KeyboardShortcutVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {VARIANTS.map((variant) => (
                <div key={variant} className="rounded-xl border p-6">
                    <p className="mb-3 text-lg leading-6 font-semibold capitalize">
                        {variant}
                    </p>
                    <ul className="space-y-2">
                        {SIZES.map(({ size, name }) => (
                            <li
                                key={size}
                                className="flex h-7 items-center justify-between text-sm text-muted-foreground"
                            >
                                {name}
                                <KeyboardShortcut
                                    keys="mod+shift+k"
                                    variant={variant}
                                    size={size}
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}
