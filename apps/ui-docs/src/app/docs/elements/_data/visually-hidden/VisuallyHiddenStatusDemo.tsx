"use client";

import { type JSX, useEffect, useState } from "react";
import { CheckIcon, CopyIcon, Volume2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

const COMMAND = "pnpm dlx linen-ui@latest add button";

export function VisuallyHiddenStatusDemo(): JSX.Element {
    const [isCopied, setIsCopied] = useState(false);
    const message = isCopied ? "The command is copied." : "";

    useEffect(() => {
        if (!isCopied) return;
        const timer = setTimeout(() => {
            setIsCopied(false);
        }, 3000);
        return () => {
            clearTimeout(timer);
        };
    }, [isCopied]);

    return (
        <div className="relative flex w-full max-w-md flex-col gap-3">
            <div className="flex items-center gap-2 rounded-md bg-muted-accent py-1.5 ps-3 pe-1.5 [--button-corner:calc(var(--radius-md)/2)]">
                <code className="min-w-0 flex-1 text-xs break-words mobile:text-sm">
                    {COMMAND}
                </code>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Copy the command"
                    onClick={() => {
                        void navigator.clipboard.writeText(COMMAND).then(() => {
                            setIsCopied(true);
                        });
                    }}
                >
                    {isCopied ? (
                        <CheckIcon
                            className="text-success-dark"
                            aria-hidden="true"
                        />
                    ) : (
                        <CopyIcon aria-hidden="true" />
                    )}
                </Button>
            </div>
            <VisuallyHidden role="status">{message}</VisuallyHidden>
            {/* Only for this example: what a screen reader says. */}
            <p
                className="flex items-center gap-1.5 px-3 text-sm text-muted-foreground"
                aria-hidden="true"
            >
                <Volume2Icon className="size-4 shrink-0" />
                {message || "Copy it to see what a screen reader says."}
            </p>
        </div>
    );
}
