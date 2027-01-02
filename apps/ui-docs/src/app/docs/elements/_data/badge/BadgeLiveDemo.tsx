import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";

export function BadgeLiveDemo(): JSX.Element {
    return (
        <div className="flex flex-col items-center gap-2 text-sm">
            <p className="flex items-center gap-1.5">
                <Badge
                    size="status"
                    variant="success"
                    aria-hidden="true"
                    className="heartbeat text-success-dark"
                />
                The docs website is live
            </p>
            <p className="flex items-center gap-1.5">
                <Badge
                    size="status"
                    variant="danger"
                    aria-hidden="true"
                    className="heartbeat text-danger-dark"
                />
                Recording a demo of linen-ui
            </p>
        </div>
    );
}
