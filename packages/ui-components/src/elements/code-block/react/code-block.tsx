/**
 * The styled CodeBlock: code that `@sgx4u/code` colors, with buttons to open it
 * in full, wrap its lines and copy it.
 */

import { useState, type ReactElement } from "react";
import { cn } from "linen-ui";
import {
    codeBlockPartClassName,
    codeBlockProps,
} from "../core/code-block-definition.js";
import {
    CodeBlockArea,
    type CodeBlockAreaPropsType,
} from "./code-block-area.js";
import {
    CodeBlockControls,
    type CodeBlockLabelsType,
} from "./code-block-controls.js";

/** The Props of a CodeBlock: its own, and every other one of a `div`. */
export type CodeBlockPropsType = Omit<
    CodeBlockAreaPropsType,
    "children" | "expanded" | "wrapped"
> &
    CodeBlockLabelsType & {
        /**
         * Whether it has the buttons that open, wrap and copy the code. `"copy"`
         * is the copy button alone, for code of one line.
         * @defaultValue `true`
         */
        readonly controls?: boolean | "copy" | undefined;
        /**
         * Whether long lines start wrapped.
         * @defaultValue `false`
         */
        readonly defaultWrapped?: boolean | undefined;
    };

/**
 * Renders code in the colors of its language, in a theme of `@sgx4u/code`. The
 * page loads only the themes its blocks have.
 *
 * Long code scrolls inside the block until it is opened in full. The code reads
 * left to right in every language, and the reader can select and copy it as it
 * is written. The buttons stay in view while the code scrolls. Under a header
 * that sticks to the top of the page, set `--code-block-top` to how far from the
 * top they stop.
 *
 * @example
 * <CodeBlock code={code} language="ts" lineNumbers markedLines="2, 4-6" />
 * @example
 * <CodeBlock code={code} theme="paper" darkTheme="midnight" />
 * @example
 * <CodeBlock code={code} font="var(--font-code), monospace" />
 * @example
 * <CodeBlock code={"pnpm add linen-ui"} language="bash" controls={false} />
 */
export function CodeBlock({
    code,
    controls = codeBlockProps.controls.default,
    defaultWrapped = false,
    expandLabel,
    wrapLabel,
    copyLabel,
    copiedLabel,
    className,
    ...props
}: CodeBlockPropsType): ReactElement {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isWrapped, setIsWrapped] = useState(defaultWrapped);

    return (
        <CodeBlockArea
            data-slot="code-block"
            {...props}
            code={code}
            expanded={isExpanded}
            wrapped={isWrapped}
            className={cn(
                controls === true && codeBlockPartClassName("withControls"),
                controls === "copy" && codeBlockPartClassName("withCopy"),
                className,
            )}
        >
            {controls && (
                <CodeBlockControls
                    code={code}
                    copyOnly={controls === "copy"}
                    expanded={isExpanded}
                    onExpandedChange={setIsExpanded}
                    wrapped={isWrapped}
                    onWrappedChange={setIsWrapped}
                    expandLabel={expandLabel}
                    wrapLabel={wrapLabel}
                    copyLabel={copyLabel}
                    copiedLabel={copiedLabel}
                    className={codeBlockPartClassName(
                        controls === "copy" ? "corner" : "toolbar",
                    )}
                />
            )}
        </CodeBlockArea>
    );
}
