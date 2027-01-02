import type { JSX } from "react";

import { drawTree } from "@/app/docs/_utils/draw-tree.util";

import { SiteText } from "@/app/_components/site/SiteText";
import { CodeBlock } from "@/components/ui/code-block";

/** Renders the parts of an element as a tree, with what the tree does not say. */
export function Composition({
    tree,
    note,
}: {
    tree: string;
    note?: string;
}): JSX.Element {
    return (
        <>
            <CodeBlock
                code={drawTree(tree)}
                language="text"
                label="The parts of the component"
                controls="copy"
                // The whole tree shows, on the background of the code under a demo.
                className="mbs-3 max-h-none [&_.code-block]:[--code-background:var(--color-background-light)]"
            />
            {note !== undefined && (
                <SiteText className="mbs-3 text-muted-foreground">
                    {note}
                </SiteText>
            )}
        </>
    );
}
