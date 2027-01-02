/**
 * The module of the Resizable: its Parts, arranged from two children. A
 * Resizable Node in a Page document renders through it.
 */

import { Children, type ReactElement, type ReactNode } from "react";
import {
    ResizableHandle,
    ResizablePanel,
    Resizable,
    type ResizableHandlePropsType,
    type ResizablePanelPropsType,
    type ResizablePropsType,
} from "../../../elements/resizable/react/resizable.js";

/**
 * The Props of a `ResizableModule`: those of a `Resizable`, and what its Parts
 * show.
 * The first child is the first panel, and the others are the second. A panel with
 * nothing to show keeps its place, empty.
 */
export type ResizableModulePropsType = ResizablePropsType & {
    /** The accessible name of the handle. */
    readonly label: string;
    /** More Props for the handle. */
    readonly handleProps?:
        Omit<ResizableHandlePropsType, "aria-label"> | undefined;
    /** More Props for the first panel. */
    readonly firstPanelProps?:
        Omit<ResizablePanelPropsType, "children"> | undefined;
    /** More Props for the second panel. */
    readonly secondPanelProps?:
        Omit<ResizablePanelPropsType, "children"> | undefined;
};

/**
 * Renders two panels and the handle between them.
 *
 * The handle is a focusable `separator` named by `label`, and reports the
 * size of the first panel. A drag or a key on it resizes the first panel,
 * and the second takes what is left. The arrow keys move it one percent,
 * Page Up and Page Down ten, and Home and End to the limits. It fills the
 * element around it. For more panels, put a Resizable inside one.
 *
 * @example
 * <ResizableModule label="Resize the sidebar" size={30} min={20} max={60}>
 *     <nav>Files</nav>
 *     <main>Editor</main>
 * </ResizableModule>
 * @see {@link Resizable} Composes the Parts by hand.
 */
export function ResizableModule({
    label,
    handleProps,
    firstPanelProps,
    secondPanelProps,
    children,
    ...root
}: ResizableModulePropsType): ReactElement {
    const [first, ...second] = (
        Array.isArray(children) ? children : [children]
    ) as readonly ReactNode[];

    return (
        <Resizable {...root}>
            <ResizablePanel {...firstPanelProps}>{first}</ResizablePanel>
            <ResizableHandle aria-label={label} {...handleProps} />
            <ResizablePanel {...secondPanelProps}>
                {Children.toArray(second)}
            </ResizablePanel>
        </Resizable>
    );
}
