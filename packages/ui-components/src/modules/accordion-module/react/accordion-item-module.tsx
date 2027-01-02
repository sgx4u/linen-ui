/**
 * One section of an AccordionModule. An AccordionItem Node in a Page document
 * renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    type AccordionContentPropsType,
    type AccordionItemPropsType,
    type AccordionTriggerPropsType,
} from "../../../elements/accordion/react/accordion.js";

/** The Props of an `AccordionItemModule`: those of `AccordionItem` and of its title. */
export type AccordionItemModulePropsType = Omit<
    AccordionItemPropsType,
    "title"
> & {
    /**
     * What the heading shows. As words it is also the value of the section when
     * there is no `value`.
     */
    readonly title: ReactNode;
    /** More Props for the title. */
    readonly triggerProps?: AccordionTriggerPropsType | undefined;
    /** More Props for the box of the content. */
    readonly contentProps?: AccordionContentPropsType | undefined;
};

/**
 * Renders one section of an Accordion: a heading, and what it shows.
 *
 * @throws {Error} When it is not inside an `Accordion`.
 * @example
 * <AccordionItemModule value="returns" title="Returns">
 *     Send it back within a month.
 * </AccordionItemModule>
 * @see {@link AccordionItem} Composes the Parts by hand.
 */
export function AccordionItemModule({
    title,
    triggerProps,
    contentProps,
    value = typeof title === "string" ? title : undefined,
    children,
    ...root
}: AccordionItemModulePropsType): ReactElement {
    return (
        <AccordionItem {...root} value={value}>
            <AccordionTrigger {...triggerProps}>{title}</AccordionTrigger>
            <AccordionContent {...contentProps}>{children}</AccordionContent>
        </AccordionItem>
    );
}
