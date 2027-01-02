import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";

export function BadgeVariantsDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-3 gap-4 desktop:grid-cols-6">
            <div className="flex w-full flex-col items-center gap-2">
                <Badge variant="primary" className="w-full">
                    Primary
                </Badge>
                <Badge variant="primary-light" className="w-full">
                    Light
                </Badge>
                <Badge variant="primary-outline" className="w-full">
                    Outline
                </Badge>
            </div>
            <div className="flex w-full flex-col items-center gap-2">
                <Badge variant="secondary" className="w-full">
                    Secondary
                </Badge>
                <Badge variant="secondary-light" className="w-full">
                    Light
                </Badge>
                <Badge variant="secondary-outline" className="w-full">
                    Outline
                </Badge>
            </div>
            <div className="flex w-full flex-col items-center gap-2">
                <Badge variant="success" className="w-full">
                    Success
                </Badge>
                <Badge variant="success-light" className="w-full">
                    Light
                </Badge>
                <Badge variant="success-outline" className="w-full">
                    Outline
                </Badge>
            </div>
            <div className="flex w-full flex-col items-center gap-2">
                <Badge variant="warn" className="w-full">
                    Warn
                </Badge>
                <Badge variant="warn-light" className="w-full">
                    Light
                </Badge>
                <Badge variant="warn-outline" className="w-full">
                    Outline
                </Badge>
            </div>
            <div className="flex w-full flex-col items-center gap-2">
                <Badge variant="danger" className="w-full">
                    Danger
                </Badge>
                <Badge variant="danger-light" className="w-full">
                    Light
                </Badge>
                <Badge variant="danger-outline" className="w-full">
                    Outline
                </Badge>
            </div>
            <div className="flex w-full flex-col items-center gap-2">
                <Badge variant="muted" className="w-full">
                    Muted
                </Badge>
                <Badge variant="muted-light" className="w-full">
                    Light
                </Badge>
                <Badge variant="muted-outline" className="w-full">
                    Outline
                </Badge>
            </div>
        </div>
    );
}
