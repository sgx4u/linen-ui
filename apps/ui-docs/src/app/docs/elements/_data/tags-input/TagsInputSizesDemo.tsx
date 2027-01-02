import type { ReactElement } from "react";

import { TagsInput } from "@/components/ui/tags-input";

/** From `xs` to `xl`, as high as the other fields. */
export function TagsInputSizesDemo(): ReactElement {
    return (
        <div className="flex w-full max-w-sm flex-col gap-4">
            {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
                <TagsInput
                    key={size}
                    size={size}
                    label={`Topics, size ${size}`}
                    labelHidden
                    defaultValue={["Theme", "Spacing"]}
                />
            ))}
        </div>
    );
}
