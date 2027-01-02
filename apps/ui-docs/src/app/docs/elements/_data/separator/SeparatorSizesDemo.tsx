import type { JSX } from "react";

import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

export function SeparatorSizesDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col items-center gap-1.5">
            <Separator size="sm" />
            <Text variant="small">Small</Text>

            <Separator size="md" className="mbs-6" />
            <Text variant="small">Medium</Text>

            <Separator size="lg" className="mbs-6" />
            <Text variant="small">Large</Text>
        </div>
    );
}
