import type { JSX, ReactNode } from "react";

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

/** Draws a word with its meaning in a tooltip. */
function Term({
    meaning,
    children,
}: {
    /** What the word means. */
    readonly meaning: string;
    /** The word. */
    readonly children: ReactNode;
}): JSX.Element {
    return (
        <Tooltip>
            <TooltipTrigger>
                {/* A button, so the keyboard reaches the word too. */}
                <button
                    type="button"
                    className="cursor-help rounded-md font-medium underline decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                    {children}
                </button>
            </TooltipTrigger>
            <TooltipContent size="sm" className="text-balance">
                {meaning}
            </TooltipContent>
        </Tooltip>
    );
}

export function TooltipTextDemo(): JSX.Element {
    return (
        <div className="mx-auto max-w-md text-sm text-pretty">
            Every{" "}
            <Term meaning="One part of a page, such as a button or a menu.">
                element
            </Term>{" "}
            takes its colors from the{" "}
            <Term meaning="The colors, fonts and corners of your whole app.">
                theme
            </Term>
            . Choose a{" "}
            <Term meaning="A ready look of the same element, such as outline.">
                variant
            </Term>{" "}
            for its look, and add your own{" "}
            <Term meaning="A short name in the code that sets one style.">
                classes
            </Term>{" "}
            when you need more.
        </div>
    );
}
