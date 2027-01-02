import type { JSX } from "react";

import { Text } from "@/components/ui/text";

const colors = [
    { value: "default", sample: "Follows the words around it" },
    { value: "primary", sample: "The main color of the theme" },
    { value: "secondary", sample: "Something worth a look" },
    { value: "success", sample: "Your page is published" },
    { value: "warn", sample: "This button has no label" },
    { value: "danger", sample: "The page could not be saved" },
    { value: "muted", sample: "Saved as a draft" },
] as const;

export function TextColorsDemo(): JSX.Element {
    return (
        <dl className="grid w-full gap-4 mobile:w-auto mobile:grid-cols-[auto_1fr]">
            {colors.map(({ value, sample }) => (
                <div
                    key={value}
                    className="flex flex-col gap-1.5 mobile:contents"
                >
                    <dt className="font-mono text-xs leading-6 text-muted-foreground">
                        {value}
                    </dt>
                    <dd>
                        <Text color={value} className="font-medium">
                            {sample}
                        </Text>
                    </dd>
                </div>
            ))}
        </dl>
    );
}
