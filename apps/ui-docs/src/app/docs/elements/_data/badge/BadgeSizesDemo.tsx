import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";

export function BadgeSizesDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge size="xs">Extra Small</Badge>
            <Badge size="sm">Small</Badge>
            <Badge size="md">Default</Badge>
            <Badge size="lg">Large</Badge>
            <Badge size="xl">Extra Large</Badge>
            <Badge size="2xl">2 Extra Large</Badge>
        </div>
    );
}
