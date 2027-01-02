/**
 * The Parts of the styled Accordion: Collapsibles that share one value.
 */

import {
    createContext,
    useContext,
    useId,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, focusByKey } from "linen-ui";
import {
    accordionClassName,
    accordionProps,
} from "../core/accordion-definition.js";
import {
    accordionItemClassName,
    accordionTriggerClassName,
} from "../core/accordion-item-definition.js";
import { type ButtonVariantType } from "../../button/core/button-definition.js";
import { useValue } from "linen-ui/react";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
    type CollapsibleContentPropsType,
    type CollapsiblePropsType,
    type CollapsibleTriggerPropsType,
} from "../../collapsible/react/collapsible.js";

/** The Props of an Accordion, and every other one of a `div`. */
export type AccordionPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "defaultValue"
> & {
    /** The values of the open sections. Giving it controls them. */
    readonly value?: readonly string[] | undefined;
    /**
     * The values of the sections that start open.
     * @defaultValue `[]`
     */
    readonly defaultValue?: readonly string[] | undefined;
    /** Runs with the values the user asks for. */
    readonly onValueChange?: ((value: readonly string[]) => void) | undefined;
    /**
     * Whether several sections can be open at once. Opening one closes the
     * other otherwise.
     * @defaultValue `false`
     */
    readonly multiple?: boolean | undefined;
    /**
     * Whether no section can be opened or closed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * The colors of each title, which are those of a Button.
     * @defaultValue `"ghost"`
     */
    readonly triggerVariant?: ButtonVariantType | undefined;
    /**
     * The level of the heading of each section.
     * @defaultValue `3`
     */
    readonly headingLevel?: CollapsibleTriggerPropsType["headingLevel"];
    /** The sections, each an `AccordionItem`. */
    readonly children?: ReactNode;
};

/** The Props of an `AccordionItem`: those of a `Collapsible`, whose state the Accordion holds. */
export type AccordionItemPropsType = Omit<
    CollapsiblePropsType,
    "open" | "defaultOpen" | "onOpenChange"
> & {
    /**
     * The value of the section, different from the others. Left out, it is an id
     * of its own, which no `defaultValue` can name.
     */
    readonly value?: string | undefined;
};

/** The Props of an `AccordionTrigger`: those of a `CollapsibleTrigger`. The Accordion gives the `headingLevel`. */
export type AccordionTriggerPropsType = Omit<
    CollapsibleTriggerPropsType,
    "headingLevel"
>;

/** The Props of an `AccordionContent`: those of a `div`. */
export type AccordionContentPropsType = CollapsibleContentPropsType;

/** What an Accordion shares with its sections. */
type AccordionSharedType = Required<
    Pick<AccordionPropsType, "headingLevel" | "triggerVariant">
> & {
    /** The values that are open. */
    readonly value: readonly string[];
    /** Whether all sections are disabled. */
    readonly disabled: boolean;
    /** Opens or closes a section. */
    readonly change: (value: string, open: boolean) => void;
};

const AccordionContext = createContext<AccordionSharedType | null>(null);

/**
 * Renders sections that open and close. Opening one closes the other, and with
 * `multiple` several can be open at once.
 *
 * The Tab key goes through the titles and the open content. On a title, the up
 * and down arrows, Home and End go to the other titles.
 *
 * @example
 * <Accordion defaultValue={["shipping"]}>
 *     <AccordionItem value="shipping">
 *         <AccordionTrigger>Shipping</AccordionTrigger>
 *         <AccordionContent>Orders leave within two days.</AccordionContent>
 *     </AccordionItem>
 * </Accordion>
 * @see AccordionItemModule, a section from a few Props.
 */
export function Accordion({
    value: valueProp,
    defaultValue = accordionProps.defaultValue.default,
    onValueChange,
    multiple = accordionProps.multiple.default,
    disabled = accordionProps.disabled.default,
    triggerVariant = accordionProps.triggerVariant.default,
    headingLevel = 3,
    onKeyDown,
    className,
    children,
    ...props
}: AccordionPropsType): ReactElement {
    const [value, setValue] = useValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });

    return (
        <div
            {...props}
            // Last, because the arrow keys find the root and the titles by it.
            data-slot="accordion"
            className={cn(accordionClassName(), className)}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                const root = event.currentTarget;
                const titles = [
                    ...root.querySelectorAll<HTMLElement>("[data-slot=accordion-trigger]"),
                ].filter(
                    // Not those of an Accordion inside a section.
                    (title) => title.closest("[data-slot=accordion]") === root,
                );
                // The keys of a control inside a section are its own.
                if (titles.includes(event.target as HTMLElement)) {
                    focusByKey(event.nativeEvent, titles);
                }
            }}
        >
            <AccordionContext
                value={{
                    value,
                    disabled,
                    triggerVariant,
                    headingLevel,
                    change(item, open) {
                        const others = value.filter((one) => one !== item);
                        if (!open) setValue(others);
                        else setValue(multiple ? [...others, item] : [item]);
                    },
                }}
            >
                {children}
            </AccordionContext>
        </div>
    );
}

/**
 * Gives what the Accordion around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `Accordion`.
 */
function useAccordion(part: string): AccordionSharedType {
    const accordion = useContext(AccordionContext);
    if (accordion === null) {
        throw new Error(`${part} must be inside an Accordion.`);
    }

    return accordion;
}

/**
 * Holds one section of an Accordion.
 *
 * @throws {Error} When it is not inside an `Accordion`.
 * @example
 * <AccordionItem value="returns">
 *     <AccordionTrigger>Returns</AccordionTrigger>
 *     <AccordionContent>Send it back within a month.</AccordionContent>
 * </AccordionItem>
 * @see AccordionItemModule, the whole of it from a few Props.
 */
export function AccordionItem({
    value: valueProp,
    disabled = false,
    className,
    ...props
}: AccordionItemPropsType): ReactElement {
    const id = useId();
    const accordion = useAccordion("AccordionItem");
    const value = valueProp ?? id;

    return (
        <Collapsible
            data-slot="accordion-item"
            {...props}
            disabled={disabled || accordion.disabled}
            open={accordion.value.includes(value)}
            onOpenChange={(open) => {
                accordion.change(value, open);
            }}
            className={cn(accordionItemClassName(), className)}
        />
    );
}

/**
 * Renders the title of a section, a heading that opens and closes it.
 *
 * @throws {Error} When it is not inside an `AccordionItem`.
 * @example
 * <AccordionTrigger>Returns</AccordionTrigger>
 * @see {@link AccordionItem}
 */
export function AccordionTrigger(
    props: AccordionTriggerPropsType,
): ReactElement {
    const { triggerVariant, headingLevel } = useAccordion("AccordionTrigger");

    return (
        <CollapsibleTrigger
            {...props}
            data-slot="accordion-trigger"
            variant={props.variant ?? triggerVariant}
            headingLevel={headingLevel}
            className={cn(accordionTriggerClassName(), props.className)}
        />
    );
}

/**
 * Renders what a section shows while it is open.
 *
 * @throws {Error} When it is not inside an `AccordionItem`.
 * @example
 * <AccordionContent>Send it back within a month.</AccordionContent>
 * @see {@link AccordionItem}
 */
export function AccordionContent(
    props: AccordionContentPropsType,
): ReactElement {
    return <CollapsibleContent data-slot="accordion-content" {...props} />;
}
