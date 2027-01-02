import type { JSX } from "react";
import { CheckIcon, StarIcon, Volume2Icon } from "lucide-react";
import { cn } from "linen-ui";

import { Badge } from "@/components/ui/badge";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

const SYMBOLS = [
    {
        words: "4 out of 5 stars",
        sign: (
            <span className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon
                        key={star}
                        className={cn(
                            "size-4 text-warn-dark",
                            star <= 4 && "fill-tone-6",
                        )}
                    />
                ))}
            </span>
        ),
    },
    {
        words: "2 lines added, 1 removed",
        sign: (
            <span className="flex gap-2 font-mono text-sm">
                <span className="text-success-dark">+2</span>
                <span className="text-danger-dark">−1</span>
            </span>
        ),
    },
    {
        words: "3 new comments",
        sign: <Badge>3</Badge>,
    },
    {
        words: "Ready to publish",
        sign: (
            <span className="flex size-6 items-center justify-center rounded-full bg-success-accent text-success-dark">
                <CheckIcon className="size-4" />
            </span>
        ),
    },
];

export function VisuallyHiddenSymbolsDemo(): JSX.Element {
    return (
        <ul className="flex w-full max-w-md flex-col divide-y divide-border">
            {SYMBOLS.map(({ words, sign }) => (
                <li
                    key={words}
                    className="relative flex min-h-12 items-center justify-between gap-2"
                >
                    <span aria-hidden="true">{sign}</span>
                    <VisuallyHidden>{words}</VisuallyHidden>
                    {/* Only for this example: what a screen reader says. */}
                    <span
                        className="flex items-center gap-1.5 text-sm text-muted-foreground"
                        aria-hidden="true"
                    >
                        <Volume2Icon className="size-4 shrink-0" />
                        {words}
                    </span>
                </li>
            ))}
        </ul>
    );
}
