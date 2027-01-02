import type { JSX } from "react";
import {
    CircleCheckIcon,
    CircleXIcon,
    ClockIcon,
    LoaderCircleIcon,
    TriangleAlertIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function BadgeIconsDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge size="lg" variant="muted">
                <ClockIcon aria-hidden="true" />
                Waiting
            </Badge>
            <Badge size="lg" variant="secondary-light">
                <LoaderCircleIcon
                    aria-hidden="true"
                    className="animate-spin motion-reduce:animate-none"
                />
                Building
            </Badge>
            <Badge size="lg" variant="success-light">
                <CircleCheckIcon aria-hidden="true" />
                Passed
            </Badge>
            <Badge size="lg" variant="warn-light">
                <TriangleAlertIcon aria-hidden="true" />
                Needs review
            </Badge>
            <Badge size="lg" variant="danger-light">
                <CircleXIcon aria-hidden="true" />
                Failed
            </Badge>
        </div>
    );
}
