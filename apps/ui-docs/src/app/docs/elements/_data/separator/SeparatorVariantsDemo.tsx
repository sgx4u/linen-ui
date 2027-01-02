import type { JSX } from "react";

import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

export function SeparatorVariantsDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col items-center gap-1.5">
            <Separator />
            <Text variant="small">Solid</Text>

            <Separator variant="dashed" className="mbs-6" />
            <Text variant="small">Dashed</Text>

            <Separator variant="gradient" className="mbs-6" />
            <Text variant="small">Gradient</Text>
        </div>
    );
}
