import type { JSX } from "react";

import { Text } from "@/components/ui/text";

const variants = [
    { value: "display", sample: "Build a page" },
    { value: "heading", sample: "Pick a component" },
    { value: "title", sample: "Change the colors" },
    { value: "subheading", sample: "Round the corners" },
    { value: "subtitle", sample: "A short line below a heading" },
    { value: "body", sample: "The words people read the most." },
    { value: "small", sample: "A hint, a date or a caption." },
    { value: "tag", sample: "New" },
] as const;

export function TextVariantsDemo(): JSX.Element {
    return (
        <dl className="w-full max-w-2xl divide-y divide-border">
            {variants.map(({ value, sample }) => (
                <div
                    key={value}
                    className="flex flex-col gap-1.5 py-3 mobile:flex-row mobile:items-baseline mobile:gap-4"
                >
                    <dt className="w-28 shrink-0 font-mono text-xs text-muted-foreground">
                        {value}
                    </dt>
                    <dd className="min-w-0">
                        <Text variant={value}>{sample}</Text>
                    </dd>
                </div>
            ))}
        </dl>
    );
}
