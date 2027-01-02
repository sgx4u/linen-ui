import type { JSX } from "react";

import { Highlight } from "@/components/ui/highlight";

const VARIANTS = [
    { variant: "mark", use: "Search results" },
    { variant: "soft", use: "A name in a sentence" },
    { variant: "outline", use: "A word to look at" },
    { variant: "underline", use: "The point of a title" },
    { variant: "marker", use: "Notes in an article" },
] as const;

export function HighlightVariantsDemo(): JSX.Element {
    return (
        <dl className="w-full max-w-2xl divide-y">
            {VARIANTS.map(({ variant, use }) => (
                <div
                    key={variant}
                    className="flex flex-col gap-2 py-4 first:pbs-0 last:pbe-0 mobile:flex-row mobile:items-center"
                >
                    <dt className="w-44 shrink-0 text-sm">
                        <span className="block font-medium">{variant}</span>
                        <span className="block text-muted-foreground">
                            {use}
                        </span>
                    </dt>
                    <dd className="text-sm">
                        <Highlight
                            text="Copy the files, then make them yours."
                            query="make them yours"
                            variant={variant}
                        />
                    </dd>
                </div>
            ))}
        </dl>
    );
}
