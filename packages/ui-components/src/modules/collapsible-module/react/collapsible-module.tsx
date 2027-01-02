/**
 * The module of the Collapsible: its Parts, arranged from a few Props. A
 * Collapsible Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    CollapsibleContent,
    Collapsible,
    CollapsibleTrigger,
    type CollapsibleContentPropsType,
    type CollapsiblePropsType,
    type CollapsibleTriggerPropsType,
} from "../../../elements/collapsible/react/collapsible.js";

/**
 * The Props of a `CollapsibleModule`: those of a `Collapsible`, and what its
 * Parts show.
 */
export type CollapsibleModulePropsType = Omit<CollapsiblePropsType, "title"> &
    Pick<CollapsibleTriggerPropsType, "headingLevel"> & {
        /** What the heading shows, which opens and closes the rest. */
        readonly title: ReactNode;
        /**
         * The colors of the title, which are those of a Button.
         * @defaultValue `"ghost"`
         */
        readonly triggerVariant?: CollapsibleTriggerPropsType["variant"];
        /** More Props for the title. */
        readonly triggerProps?: CollapsibleTriggerPropsType | undefined;
        /** More Props for the box of the children. */
        readonly contentProps?: CollapsibleContentPropsType | undefined;
    };

/**
 * Renders a title that shows and hides what is under it.
 *
 * @example
 * <CollapsibleModule title="Shipping" headingLevel={3}>
 *     <p>Orders leave within two days.</p>
 * </CollapsibleModule>
 * @see {@link Collapsible} Composes the Parts by hand.
 * @see Accordion, for several that belong together.
 */
export function CollapsibleModule({
    title,
    triggerVariant,
    headingLevel,
    triggerProps,
    contentProps,
    children,
    ...root
}: CollapsibleModulePropsType): ReactElement {
    return (
        <Collapsible {...root}>
            <CollapsibleTrigger
                variant={triggerVariant}
                headingLevel={headingLevel}
                {...triggerProps}
            >
                {title}
            </CollapsibleTrigger>
            <CollapsibleContent {...contentProps}>
                {children}
            </CollapsibleContent>
        </Collapsible>
    );
}
