import type { JSX } from "react";
import {
    LockIcon,
    PaletteIcon,
    SquareRoundCornerIcon,
    TypeIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { Badge } from "@/components/ui/badge";
import {
    TreeItem,
    TreeItemContent,
    TreeItemTrigger,
    TreeView,
} from "@/components/ui/tree-view";

const COLORS = [
    { name: "Primary", className: "bg-primary" },
    { name: "Success", className: "bg-success" },
    { name: "Warn", className: "bg-warn" },
    { name: "Danger", className: "bg-danger" },
];

const CORNERS = [
    { name: "Small", className: "rounded-sm" },
    { name: "Medium", className: "rounded-md" },
    { name: "Large", className: "rounded-lg" },
];

/** Lets the label fill the row, so that it can hold something at its end. */
const FULL_ROW = "[&>:last-child]:flex-1";

export function TreeViewRowsDemo(): JSX.Element {
    return (
        <TreeView
            className="max-w-sm"
            label="Theme"
            defaultExpanded={["colors", "corners"]}
            defaultValue={["Success"]}
        >
            <TreeItem value="colors">
                <TreeItemTrigger
                    icon={<PaletteIcon className="size-4" aria-hidden="true" />}
                    className={FULL_ROW}
                >
                    <span className="flex items-center justify-between gap-2">
                        Colors
                        <Badge variant="muted-light" size="sm">
                            {COLORS.length}
                        </Badge>
                    </span>
                </TreeItemTrigger>
                <TreeItemContent>
                    {COLORS.map(({ name, className }) => (
                        <TreeItem key={name} value={name}>
                            <TreeItemTrigger
                                icon={
                                    <span
                                        className={cn(
                                            "size-4 rounded-full",
                                            className,
                                        )}
                                        aria-hidden="true"
                                    />
                                }
                                className={FULL_ROW}
                            >
                                <span className="flex items-center justify-between gap-2">
                                    {name}
                                    <code className="text-xs text-muted-foreground">
                                        {className}
                                    </code>
                                </span>
                            </TreeItemTrigger>
                        </TreeItem>
                    ))}
                </TreeItemContent>
            </TreeItem>
            <TreeItem value="corners">
                <TreeItemTrigger
                    icon={
                        <SquareRoundCornerIcon
                            className="size-4"
                            aria-hidden="true"
                        />
                    }
                    className={FULL_ROW}
                >
                    <span className="flex items-center justify-between gap-2">
                        Corners
                        <Badge variant="muted-light" size="sm">
                            {CORNERS.length}
                        </Badge>
                    </span>
                </TreeItemTrigger>
                <TreeItemContent>
                    {CORNERS.map(({ name, className }) => (
                        <TreeItem key={name} value={name}>
                            <TreeItemTrigger
                                icon={
                                    <span
                                        className={cn(
                                            "size-4 border-s-2 border-t-2 border-foreground",
                                            className,
                                        )}
                                        aria-hidden="true"
                                    />
                                }
                                className={FULL_ROW}
                            >
                                <span className="flex items-center justify-between gap-2">
                                    {name}
                                    <code className="text-xs text-muted-foreground">
                                        {className}
                                    </code>
                                </span>
                            </TreeItemTrigger>
                        </TreeItem>
                    ))}
                </TreeItemContent>
            </TreeItem>
            <TreeItem value="fonts" disabled>
                <TreeItemTrigger
                    icon={<TypeIcon className="size-4" aria-hidden="true" />}
                    className={FULL_ROW}
                >
                    <span className="flex items-center justify-between gap-2">
                        Fonts
                        <LockIcon
                            className="size-3.5"
                            role="img"
                            aria-label="Locked"
                        />
                    </span>
                </TreeItemTrigger>
            </TreeItem>
        </TreeView>
    );
}
