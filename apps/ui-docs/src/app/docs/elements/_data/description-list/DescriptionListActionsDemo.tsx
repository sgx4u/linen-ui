"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/ui/description-list";

const COMMANDS = [
    ["Start a project", "npx linen-ui init"],
    ["Add a component", "npx linen-ui add button"],
    ["Add several", "npx linen-ui add card dialog tabs"],
] as const;

export function DescriptionListActionsDemo(): JSX.Element {
    const [copied, setCopied] = useState("");

    return (
        <DescriptionList divided className="max-w-md">
            {COMMANDS.map(([term, command]) => (
                <DescriptionListItem key={term}>
                    <DescriptionListTerm>{term}</DescriptionListTerm>
                    <DescriptionListDetails className="flex items-center justify-between gap-2">
                        <code>{command}</code>
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`${copied === command ? "Copied" : "Copy"}: ${term}`}
                            onClick={async () => {
                                await navigator.clipboard.writeText(command);
                                setCopied(command);
                            }}
                        >
                            {copied === command ? "Copied" : "Copy"}
                        </Button>
                    </DescriptionListDetails>
                </DescriptionListItem>
            ))}
        </DescriptionList>
    );
}
