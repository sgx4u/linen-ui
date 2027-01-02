import type { JSX } from "react";
import NextLink from "next/link";
import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardModule } from "@/components/ui/card-module";

const CHANGES = [
    "Every element has its own page",
    "Examples in light and dark",
    "One command adds a component",
];

export function CardModuleDemo(): JSX.Element {
    return (
        <CardModule
            className="w-full max-w-md"
            title="What is new in v1.0.0"
            description="The changes of this release of linen-ui."
            footer={
                <Button asChild variant="outline">
                    <NextLink href="/docs/releases">
                        Read the release notes
                    </NextLink>
                </Button>
            }
        >
            <ul className="space-y-2 text-sm">
                {CHANGES.map((change) => (
                    <li key={change} className="flex items-center gap-1.5">
                        <CheckIcon
                            aria-hidden="true"
                            className="size-4 shrink-0 text-success-dark"
                        />
                        {change}
                    </li>
                ))}
            </ul>
        </CardModule>
    );
}
