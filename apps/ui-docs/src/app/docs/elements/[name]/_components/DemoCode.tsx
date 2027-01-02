"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";

/** The lines of the code that show before it is opened. */
const PREVIEW_LINES = 6;

/**
 * Renders the code under a demo, in the same box. Its first lines fade out until
 * the button that floats over them opens the rest. The button then stays on the
 * screen while the reader scrolls through the code.
 */
export function DemoCode({
    title,
    code,
}: {
    /** What the code is of, for a screen reader. */
    title: string;
    code: string;
}): JSX.Element {
    const [isShown, setIsShown] = useState(false);

    return (
        <div className="relative">
            <CodeBlock
                label={`Code of ${title}`}
                code={
                    isShown ? code : code.split("\n", PREVIEW_LINES).join("\n")
                }
                controls={isShown}
                inert={!isShown}
                className={cn(
                    // The buttons stop under the menu at the top of the page.
                    "[--code-block-top:2rem] tablet:[--code-block-top:1.5rem] laptop:[--code-block-top:0.5rem] 2xl:[--code-block-top:-2rem]",
                    "rounded-t-none rounded-b-[calc(var(--radius-xl)-1px)] border-0 border-t [&_.code-block]:[--code-background:var(--color-background-light)]",
                    // Room for the button under the last line.
                    isShown && "*:data-[slot=code-block-pre]:pbe-16",
                )}
            />
            {!isShown && (
                <div className="absolute inset-x-0 top-px bottom-0 rounded-b-[calc(var(--radius-xl)-1px)] bg-linear-to-t from-background-light to-transparent" />
            )}
            <div className="pointer-events-none sticky bottom-4 -mbs-12 flex justify-center pbe-4">
                <Button
                    variant="outline"
                    size="sm"
                    aria-expanded={isShown}
                    className="pointer-events-auto rounded-full bg-background shadow-md"
                    onClick={() => setIsShown(!isShown)}
                >
                    {isShown ? "Hide code" : "Show code"}
                    <span className="sr-only"> of {title}</span>
                </Button>
            </div>
        </div>
    );
}
