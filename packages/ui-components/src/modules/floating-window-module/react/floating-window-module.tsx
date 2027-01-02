/**
 * The module of the FloatingWindow: its Parts, arranged from a few Props. A
 * FloatingWindow Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { wordsOr } from "linen-ui/react";
import { floatingWindowProps } from "../../../elements/floating-window/core/floating-window-definition.js";
import {
    FloatingWindow,
    FloatingWindowBody,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowMaximize,
    FloatingWindowMinimize,
    FloatingWindowTitle,
    FloatingWindowTrigger,
    type FloatingWindowContentPropsType,
    type FloatingWindowPropsType,
    type FloatingWindowTriggerPropsType,
} from "../../../elements/floating-window/react/floating-window.js";

/** The Props of a `FloatingWindowModule`: those of a `FloatingWindow`, and what its Parts show. */
export type FloatingWindowModulePropsType = Omit<
    FloatingWindowPropsType,
    "defaultSize"
> & {
    /** The heading in the header, which names the window. */
    readonly title: ReactNode;
    /**
     * The words of the button that opens it. Blank ones count as none.
     * @defaultValue `"Open"`
     */
    readonly triggerLabel?: string | undefined;
    /**
     * The width it opens with, in pixels.
     * @defaultValue `384`
     */
    readonly width?: number | undefined;
    /**
     * The height it opens with, in pixels.
     * @defaultValue `288`
     */
    readonly height?: number | undefined;
    /** What the window holds. */
    readonly children?: ReactNode;
    /** Props for the `FloatingWindowTrigger`. */
    readonly triggerProps?: FloatingWindowTriggerPropsType | undefined;
    /** Props for the `FloatingWindowContent`. */
    readonly contentProps?: FloatingWindowContentPropsType | undefined;
};

/**
 * Renders a button and the window it opens, with a title, a button to minimize
 * it, one to maximize it and one to close it.
 *
 * @example
 * <FloatingWindowModule title="Theme notes" triggerLabel="Notes">
 *     <p>Try a color on the page behind.</p>
 * </FloatingWindowModule>
 * @see {@link FloatingWindow} Composes the Parts by hand.
 */
export function FloatingWindowModule({
    title,
    triggerLabel,
    width = floatingWindowProps.width.default,
    height = floatingWindowProps.height.default,
    children,
    triggerProps,
    contentProps,
    ...root
}: FloatingWindowModulePropsType): ReactElement {
    return (
        <FloatingWindow {...root} defaultSize={{ width, height }}>
            <FloatingWindowTrigger {...triggerProps}>
                {wordsOr(
                    triggerLabel,
                    floatingWindowProps.triggerLabel.default,
                )}
            </FloatingWindowTrigger>
            <FloatingWindowContent {...contentProps}>
                <FloatingWindowHeader>
                    <FloatingWindowTitle>{title}</FloatingWindowTitle>
                    <FloatingWindowMinimize />
                    <FloatingWindowMaximize />
                    <FloatingWindowClose />
                </FloatingWindowHeader>
                <FloatingWindowBody>{children}</FloatingWindowBody>
            </FloatingWindowContent>
        </FloatingWindow>
    );
}
