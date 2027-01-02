/**
 * The module of the DualListbox: its Parts, arranged as two lists and the buttons
 * between them. A DualListbox Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import {
    DualListboxActions,
    DualListboxHeading,
    DualListboxList,
    DualListboxPanel,
    DualListbox,
    type DualListboxActionsPropsType,
    type DualListboxHeadingPropsType,
    type DualListboxListPropsType,
    type DualListboxPanelPropsType,
    type DualListboxPropsType,
} from "../../../elements/dual-listbox/react/dual-listbox.js";

/** The Props of a `DualListboxModule`: those of a `DualListbox`, and its lists. */
export type DualListboxModulePropsType = Omit<
    DualListboxPropsType,
    "children"
> & {
    /**
     * The names of the two lists.
     * @defaultValue `["Available", "Chosen"]`
     */
    readonly titles?: readonly [available: string, chosen: string] | undefined;
    /** More Props for both panels. */
    readonly panelProps?:
        Omit<DualListboxPanelPropsType, "side" | "children"> | undefined;
    /** More Props for both headings. */
    readonly headingProps?:
        Omit<DualListboxHeadingPropsType, "children"> | undefined;
    /** More Props for both lists. */
    readonly listProps?: Omit<DualListboxListPropsType, "label"> | undefined;
    /** More Props for the box of the buttons. */
    readonly actionsProps?: DualListboxActionsPropsType | undefined;
};

/**
 * Renders what there is and what is chosen side by side, to move items from one to
 * the other.
 *
 * Each list picks items as a SelectionArea does, with the pointer or the keys. The
 * buttons move the picked ones, or all of them.
 *
 * @example
 * <DualListboxModule
 *     label="Columns"
 *     options={["Name", "Age"]}
 *     onValueChange={setColumns}
 * />
 * @see {@link DualListbox} Composes the Parts by hand.
 */
export function DualListboxModule({
    titles = ["Available", "Chosen"],
    panelProps,
    headingProps,
    listProps,
    actionsProps,
    ...root
}: DualListboxModulePropsType): ReactElement {
    return (
        <DualListbox {...root}>
            <DualListboxPanel side="source" {...panelProps}>
                <DualListboxHeading {...headingProps}>
                    {titles[0]}
                </DualListboxHeading>
                <DualListboxList label={titles[0]} {...listProps} />
            </DualListboxPanel>
            <DualListboxActions {...actionsProps} />
            <DualListboxPanel side="destination" {...panelProps}>
                <DualListboxHeading {...headingProps}>
                    {titles[1]}
                </DualListboxHeading>
                <DualListboxList label={titles[1]} {...listProps} />
            </DualListboxPanel>
        </DualListbox>
    );
}
