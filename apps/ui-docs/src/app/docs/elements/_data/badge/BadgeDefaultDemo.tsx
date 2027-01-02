import type { JSX } from "react";
import { CheckIcon, ScaleIcon, SparklesIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function BadgeDefaultDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge size="lg">v1.0.0</Badge>
            <Badge size="lg" variant="secondary-light">
                <SparklesIcon aria-hidden="true" />
                New
            </Badge>
            <Badge size="lg" variant="success-light">
                <CheckIcon aria-hidden="true" />
                Published
            </Badge>
            <Badge size="lg" variant="outline">
                <ScaleIcon aria-hidden="true" />
                MIT licensed
            </Badge>
        </div>
    );
}
