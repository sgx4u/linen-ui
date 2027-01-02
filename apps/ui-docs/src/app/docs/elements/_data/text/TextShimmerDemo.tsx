import type { JSX } from "react";

import { Text } from "@/components/ui/text";

export function TextShimmerDemo(): JSX.Element {
    return (
        <div className="flex flex-col items-center gap-3 text-center">
            <Text as="p" className="w-fit shimmer text-2xl font-semibold">
                Making your theme…
            </Text>
            <Text as="p" color="muted" className="w-fit shimmer">
                Reading the files of the project
            </Text>
            <Text
                as="p"
                color="secondary"
                className="w-fit shimmer font-medium"
            >
                It takes the color of the words
            </Text>
        </div>
    );
}
