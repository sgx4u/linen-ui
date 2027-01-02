/** The Part of the CodeBlock with its buttons: open in full, wrap and copy. */

import { type ComponentPropsWithRef, type ReactElement } from "react";
import { cn } from "linen-ui";
import { useCopy } from "linen-ui/react";
import { Copy, TextWrap, UnfoldVertical } from "lucide-react";
import { codeBlockPartClassName } from "../core/code-block-definition.js";
import { Button } from "../../button/react/button.js";
import { Icon } from "../../icon/react/icon.js";
import { Toggle } from "../../toggle/react/toggle.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The words of the buttons of a CodeBlock. */
export type CodeBlockLabelsType = {
    /**
     * The name of the button that shows all of the code.
     * @defaultValue `"Expand"`
     */
    readonly expandLabel?: string | undefined;
    /**
     * The name of the button that wraps long lines.
     * @defaultValue `"Wrap"`
     */
    readonly wrapLabel?: string | undefined;
    /**
     * The name of the button that copies the code.
     * @defaultValue `"Copy"`
     */
    readonly copyLabel?: string | undefined;
    /**
     * What it says for a moment after it copied.
     * @defaultValue `"Copied"`
     */
    readonly copiedLabel?: string | undefined;
};

/** The Props of the CodeBlockControls, and every other one of a `div`. */
export type CodeBlockControlsPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> &
    CodeBlockLabelsType & {
        /** The code to copy. */
        readonly code: string;
        /**
         * Whether the copy button is the only one.
         * @defaultValue `false`
         */
        readonly copyOnly?: boolean | undefined;
        /** Whether the code is as high as it is long. */
        readonly expanded: boolean;
        /** Runs with the height the reader asks for. */
        readonly onExpandedChange: (expanded: boolean) => void;
        /** Whether long lines wrap. */
        readonly wrapped: boolean;
        /** Runs with the wrapping the reader asks for. */
        readonly onWrappedChange: (wrapped: boolean) => void;
    };

/**
 * Renders the button that copies the code, and says for a moment that it did.
 * When the browser does not allow it the button stays as it is and the page
 * reports the error.
 */
function CopyCode({
    code,
    label,
    copiedLabel,
}: {
    readonly code: string;
    readonly label: string;
    readonly copiedLabel: string;
}): ReactElement {
    const [isCopied, copy] = useCopy();

    return (
        <>
            <Button
                variant="ghost"
                size="icon-sm"
                aria-label={label}
                className={codeBlockPartClassName("control")}
                onClick={() => copy(code)}
            >
                {isCopied ? (
                    <Icon name="check" size="sm" />
                ) : (
                    <Copy aria-hidden="true" />
                )}
            </Button>
            <VisuallyHidden role="status">
                {isCopied ? copiedLabel : ""}
            </VisuallyHidden>
        </>
    );
}

/**
 * Renders the buttons of a CodeBlock, in the colors of the code theme around
 * them.
 *
 * @example
 * <CodeBlockControls
 *     code={code}
 *     expanded={isExpanded}
 *     onExpandedChange={setIsExpanded}
 *     wrapped={isWrapped}
 *     onWrappedChange={setIsWrapped}
 * />
 * @see {@link CodeBlockArea} The code they are for.
 */
export function CodeBlockControls({
    code,
    copyOnly = false,
    expanded,
    onExpandedChange,
    wrapped,
    onWrappedChange,
    expandLabel = "Expand",
    wrapLabel = "Wrap",
    copyLabel = "Copy",
    copiedLabel = "Copied",
    className,
    ...props
}: CodeBlockControlsPropsType): ReactElement {
    return (
        <div
            data-slot="code-block-controls"
            {...props}
            className={cn(
                // The class the themes of `@sgx4u/code` look for.
                "code-block",
                codeBlockPartClassName("controls"),
                className,
            )}
        >
            {!copyOnly && (
                <>
                    <Toggle
                        size="icon-sm"
                        aria-label={expandLabel}
                        pressed={expanded}
                        onPressedChange={onExpandedChange}
                        className={codeBlockPartClassName("control")}
                    >
                        <UnfoldVertical aria-hidden="true" />
                    </Toggle>
                    <Toggle
                        size="icon-sm"
                        aria-label={wrapLabel}
                        pressed={wrapped}
                        onPressedChange={onWrappedChange}
                        className={codeBlockPartClassName("control")}
                    >
                        <TextWrap aria-hidden="true" />
                    </Toggle>
                </>
            )}
            <CopyCode code={code} label={copyLabel} copiedLabel={copiedLabel} />
        </div>
    );
}
