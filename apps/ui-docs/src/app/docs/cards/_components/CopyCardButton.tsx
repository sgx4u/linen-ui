"use client";

import { type JSX, useState } from "react";
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";

/** How long the check mark stays, in milliseconds. */
const DONE_TIME = 2000;

/** Loads the code of a card. Its pictures come from this website. */
async function loadCardCode(topic: string, name: string): Promise<Blob> {
    const { default: cards } = (await import(
        `@/generated/cards/code/${topic}.json`
    )) as { default: Record<string, string> };
    const code = cards[name]!.replaceAll(
        /(?<=["`])\/assets\//g,
        `${URLS.BASE}/assets/`,
    );

    return new Blob([code], { type: "text/plain" });
}

/** Renders the button that copies the code of a card. */
export function CopyCardButton({
    topic,
    name,
    title,
}: {
    topic: string;
    name: string;
    /** What the card is called on the page. */
    title: string;
}): JSX.Element {
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

    const copy = async (): Promise<void> => {
        try {
            // Safari copies only during the press, so it gets a promise.
            await navigator.clipboard.write([
                new ClipboardItem({ "text/plain": loadCardCode(topic, name) }),
            ]);
            setState("copied");
        } catch (error) {
            console.error("The card was not copied.", error);
            setState("failed");
        }
        setTimeout(() => setState("idle"), DONE_TIME);
    };
    const [label, Icon] = {
        idle: ["Copy", CopyIcon] as const,
        copied: ["Copied", CheckIcon] as const,
        failed: ["Failed", XIcon] as const,
    }[state];

    return (
        <Button
            variant="ghost"
            size="sm"
            aria-label={`${label}: ${title}`}
            className="text-muted-foreground"
            onClick={copy}
        >
            <Icon aria-hidden="true" />
            {label}
        </Button>
    );
}
