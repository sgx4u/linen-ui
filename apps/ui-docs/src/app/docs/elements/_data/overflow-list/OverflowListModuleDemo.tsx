import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";
import { OverflowListModule } from "@/components/ui/overflow-list-module";

const tags = [
    "Button",
    "Card",
    "Dialog",
    "Dropdown Menu",
    "Popover",
    "Tabs",
    "Tooltip",
    "Table",
];

export function OverflowListModuleDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm">
            <OverflowListModule>
                {tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                        {tag}
                    </Badge>
                ))}
            </OverflowListModule>
        </div>
    );
}
