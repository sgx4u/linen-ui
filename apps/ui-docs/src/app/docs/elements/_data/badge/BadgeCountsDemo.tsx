import type { JSX } from "react";
import { BellIcon, CircleDotIcon, GitPullRequestIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function BadgeCountsDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline">
                <CircleDotIcon aria-hidden="true" />
                Issues
                <Badge size="xs" variant="muted">
                    12
                </Badge>
            </Button>
            <Button variant="outline">
                <GitPullRequestIcon aria-hidden="true" />
                Pull requests
                <Badge size="xs" variant="secondary">
                    3
                </Badge>
            </Button>
            <span className="relative flex">
                <Button
                    variant="outline"
                    size="icon"
                    aria-label="Notifications, 5 unread"
                >
                    <BellIcon aria-hidden="true" />
                </Button>
                <Badge
                    size="xs"
                    variant="danger"
                    aria-hidden="true"
                    className="pointer-events-none absolute -end-2 -top-2 min-w-4.5 px-1 ring-2 ring-background"
                >
                    5
                </Badge>
            </span>
        </div>
    );
}
