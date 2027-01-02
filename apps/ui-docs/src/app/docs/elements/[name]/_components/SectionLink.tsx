"use client";

import { type JSX, useState } from "react";
import { CheckIcon, LinkIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** How long the result stays, in milliseconds. */
const DONE_TIME = 2000;

/** Renders the button beside a title that copies the address of its section. */
export function SectionLink({
    id,
    title,
}: {
    id: string;
    title: string;
}): JSX.Element {
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

    const copyAddress = async (): Promise<void> => {
        const address = new URL(window.location.href);
        address.hash = id;
        window.history.replaceState(window.history.state, "", address);
        try {
            await navigator.clipboard.writeText(address.href);
            setState("copied");
        } catch (error) {
            console.error("The link was not copied.", error);
            setState("failed");
        }
        setTimeout(() => setState("idle"), DONE_TIME);
    };
    const [label, Icon] = {
        idle: [`Copy the link to ${title}`, LinkIcon] as const,
        copied: ["Link copied", CheckIcon] as const,
        failed: ["Copy failed", XIcon] as const,
    }[state];

    return (
        <Button
            variant="ghost"
            size="icon-xs"
            aria-label={label}
            onClick={copyAddress}
            className="text-muted-foreground opacity-0 transition-opacity group-hover/section:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
        >
            <Icon aria-hidden="true" />
        </Button>
    );
}
