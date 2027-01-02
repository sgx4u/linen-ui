/**
 * The module of the Accordion: its Parts, arranged from a list of sections. An
 * Accordion Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    Accordion,
    type AccordionPropsType,
} from "../../../elements/accordion/react/accordion.js";
import {
    AccordionItemModule,
    type AccordionItemModulePropsType,
} from "./accordion-item-module.js";

/** One section of an `AccordionModule`: the Props of an `AccordionItemModule`. */
export type AccordionModuleItemType = Omit<
    AccordionItemModulePropsType,
    "children" | "content" | "value"
> & {
    /** The value of the section, different from the others. */
    readonly value: string;
    /** What the section shows while it is open. */
    readonly content: ReactNode;
};

/** The Props of an `AccordionModule`: those of an `Accordion`, and its sections. */
export type AccordionModulePropsType = AccordionPropsType & {
    /** The sections, in order. `children` come after them. */
    readonly items?: readonly AccordionModuleItemType[] | undefined;
};

/**
 * Renders a whole Accordion from a list.
 *
 * @example
 * <AccordionModule
 *     items={[
 *         { value: "shipping", title: "Shipping", content: "Two days." },
 *         { value: "returns", title: "Returns", content: "Within a month." },
 *     ]}
 * />
 * @see Accordion, to compose the Parts by hand.
 */
export function AccordionModule({
    items = [],
    children,
    ...props
}: AccordionModulePropsType): ReactElement {
    return (
        <Accordion {...props}>
            {items.map(({ content, ...item }) => (
                <AccordionItemModule key={item.value} {...item}>
                    {content}
                </AccordionItemModule>
            ))}
            {children}
        </Accordion>
    );
}
