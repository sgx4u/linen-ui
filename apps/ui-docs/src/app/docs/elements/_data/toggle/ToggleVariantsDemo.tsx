import { BookmarkIcon } from "lucide-react";
import type { JSX } from "react";

import { Toggle } from "@/components/ui/toggle";

const COLORS = [
    { name: "Default", variants: ["ghost", null, "outline"] },
    {
        name: "Primary",
        variants: ["primary-ghost", "primary-light", "primary-outline"],
    },
    {
        name: "Secondary",
        variants: ["secondary-ghost", "secondary-light", "secondary-outline"],
    },
    {
        name: "Success",
        variants: ["success-ghost", "success-light", "success-outline"],
    },
    { name: "Warn", variants: ["warn-ghost", "warn-light", "warn-outline"] },
    {
        name: "Danger",
        variants: ["danger-ghost", "danger-light", "danger-outline"],
    },
    {
        name: "Muted",
        variants: ["muted-ghost", "muted-light", "muted-outline"],
    },
] as const;

const LOOKS = ["Ghost", "Light", "Outline"];

export function ToggleVariantsDemo(): JSX.Element {
    return (
        <div className="mx-auto grid w-full max-w-sm grid-cols-[1fr_repeat(3,3.5rem)] items-center justify-items-center gap-y-2 text-sm">
            <span />
            {LOOKS.map((look) => (
                <span key={look} className="text-xs text-muted-foreground">
                    {look}
                </span>
            ))}
            {COLORS.map(({ name, variants }) => (
                <div key={name} className="contents">
                    <span className="justify-self-start">{name}</span>
                    {variants.map((variant, index) =>
                        variant === null ? (
                            <span key={index} />
                        ) : (
                            <Toggle
                                key={variant}
                                variant={variant}
                                aria-label={`${name}, ${LOOKS[index] ?? ""}`}
                                // The last of each row shows the pressed look.
                                defaultPressed={index === 2}
                            >
                                <BookmarkIcon
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </Toggle>
                        ),
                    )}
                </div>
            ))}
        </div>
    );
}
