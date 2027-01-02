import type { JSX } from "react";
import Link from "next/link";
import { BlocksIcon, TerminalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function SeparatorLabelDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-xs flex-col gap-3">
            <Button asChild>
                <Link href="/docs/installation">
                    <TerminalIcon aria-hidden="true" />
                    Install with a command
                </Link>
            </Button>
            {/* The word says it already, so the lines are only for the look. */}
            <div className="flex items-center gap-2 text-sm">
                <Separator decorative className="w-auto flex-1" />
                or
                <Separator decorative className="w-auto flex-1" />
            </div>
            <Button asChild variant="outline">
                <Link href="/docs/components">
                    <BlocksIcon aria-hidden="true" />
                    Look at the components
                </Link>
            </Button>
        </div>
    );
}
