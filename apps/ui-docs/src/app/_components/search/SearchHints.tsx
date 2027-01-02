import type { JSX, ReactNode } from "react";
import { ArrowUpDownIcon, CornerDownLeftIcon } from "lucide-react";

import { cn } from "linen-ui";

import { Badge } from "@/components/ui/badge";
import { SiteText } from "@/app/_components/site/SiteText";

/** Renders a key, and what it does. */
function Hint({
    label,
    className,
    children,
}: {
    label: string;
    className: string;
    children: ReactNode;
}): JSX.Element {
    return (
        <SiteText
            as="tag"
            className="flex items-center gap-1.5 text-muted-foreground"
        >
            <Badge
                variant="muted"
                size="sm"
                className={cn("rounded-md bg-muted-light", className)}
            >
                {children}
            </Badge>
            {label}
        </SiteText>
    );
}

/** Renders the keys that work in the search, at its bottom. */
export function SearchHints(): JSX.Element {
    return (
        <div className="flex items-center gap-4 p-3">
            <Hint label="Navigate" className="size-6 p-0.5">
                <ArrowUpDownIcon className="size-3.5" />
            </Hint>
            <Hint label="Open" className="size-6 p-0.5">
                <CornerDownLeftIcon className="size-3.5" />
            </Hint>
            <Hint label="Close" className="h-6 p-1.5">
                Esc
            </Hint>
        </div>
    );
}
