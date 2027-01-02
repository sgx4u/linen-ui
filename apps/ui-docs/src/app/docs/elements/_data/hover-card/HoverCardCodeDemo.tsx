import type { JSX } from "react";
import Link from "next/link";

import { CodeBlock } from "@/components/ui/code-block";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";

const NAMES = {
    Button: {
        text: "Starts an action. It can look like a link too.",
        code: `<Button>Read the guide</Button>`,
        href: "/docs/elements/button",
    },
    Card: {
        text: "Keeps one topic together in a box.",
        code: `<Card>
    <CardTitle>Colors</CardTitle>
</Card>`,
        href: "/docs/elements/card",
    },
    Badge: {
        text: "Shows a short state or a label.",
        code: `<Badge variant="success">Ready</Badge>`,
        href: "/docs/elements/badge",
    },
};

export function HoverCardCodeDemo(): JSX.Element {
    /** Draws the name of an element, with a card that shows how to use it. */
    const renderName = (name: keyof typeof NAMES): JSX.Element => {
        const { text, code, href } = NAMES[name];

        return (
            <HoverCard className="inline">
                <HoverCardTrigger>
                    <Link
                        href={href}
                        className="rounded-md bg-muted-accent px-1.5 py-0.5 font-mono text-sm font-medium hover:bg-muted-light"
                    >
                        {name}
                    </Link>
                </HoverCardTrigger>
                <HoverCardContent side="top" className="w-96 space-y-3">
                    <p className="text-sm">{text}</p>
                    <CodeBlock
                        code={code}
                        controls={false}
                        aria-label={`How to use the ${name}`}
                    />
                </HoverCardContent>
            </HoverCard>
        );
    };

    return (
        <div className="w-full max-w-md">
            <p className="text-lg leading-6 font-semibold">
                Build a guide card
            </p>
            <div className="text-muted-foreground">
                Put the title and the text in a{" "}
                {renderName("Card")}
                . Add a{" "}
                {renderName("Badge")}{" "}
                when the guide is new, and end with one{" "}
                {renderName("Button")}{" "}
                that opens it.
            </div>
        </div>
    );
}
