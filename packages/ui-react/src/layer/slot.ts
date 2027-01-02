/**
 * Merges props onto one child element and draws nothing of its own.
 * Handlers of both run, class names merge, styles merge, and refs are
 * composed. Any other prop of the Slot replaces the child's.
 * `asChild` on a Part renders through this.
 */

import {
    cloneElement,
    createElement,
    Fragment,
    isValidElement,
    useMemo,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
import { cn } from "@linen-ui/core";
import { fromServer } from "./from-server.js";
import { writeRef } from "./write-ref.js";

/** The props of Slot. */
export type SlotPropsType = {
    /** The one element the props are merged onto. */
    readonly children?: ReactNode;
    /** Merged with the child's class names, which win where both set a thing. */
    readonly className?: string | undefined;
    /** Composed with the child's ref, so both receive the element. */
    readonly ref?: Ref<HTMLElement> | null | undefined;
    /** Any other prop of the child. An `undefined` value changes nothing. */
    readonly [name: string]: unknown;
};

/**
 * Renders its child element with the Slot's props merged on, and adds no
 * element, role or name of its own.
 *
 * Class names merge through `cn`, and where both set the same thing the
 * child's wins: `px-8` on the child of a Button replaces the Button's own
 * padding. Styles merge with the Slot's property winning, and refs are
 * composed. Where both have an event handler, the child's runs first and then
 * the Slot's, and what the child's returned is the result, so a Button stays
 * busy for its own promise. Any other defined prop replaces the child's.
 * Text, a fragment, several children and no children are drawn as they
 * are, and the other props are then dropped.
 *
 * @example
 * <Slot className="underline" onClick={() => {}}>
 *     <a href="/docs">Docs</a>
 * </Slot>
 * @see {@link Part} Draws a Part, through Slot when `asChild` is set.
 */
export function Slot(props: SlotPropsType): ReactElement {
    const { children, className, ref, ...rest } = props;
    const child = singleElement(children);
    const refs = useBothRefs(child?.props.ref, ref);

    if (child === undefined) return createElement(Fragment, null, children);

    const merged: Record<string, unknown> = {
        className: cn(className, child.props.className) || undefined,
        ref: refs,
    };
    for (const [key, value] of Object.entries(rest)) {
        if (value !== undefined) {
            merged[key] = composed(key, child.props[key], value);
        }
    }

    return cloneElement(child, merged);
}

/**
 * Returns `children` when it is one element that props can go on, or `undefined`
 * for text, a list, a fragment and the like, such as `Suspense`, whose type is a
 * symbol.
 */
export function singleElement(
    children: ReactNode,
): ReactElement<SlotPropsType> | undefined {
    const child = fromServer(children);
    if (!isValidElement<SlotPropsType>(child)) return undefined;
    if (typeof child.type === "symbol") return undefined;

    return child;
}

/** Returns the value the child gets for a prop that the Slot also sets. */
function composed(
    key: string,
    childValue: unknown,
    slotValue: unknown,
): unknown {
    // Both styles apply; where they name the same property, the Slot's wins.
    if (key === "style") {
        return { ...(childValue as object), ...(slotValue as object) };
    }

    if (
        !/^on[A-Z]/.test(key) ||
        typeof childValue !== "function" ||
        typeof slotValue !== "function"
    ) {
        return slotValue;
    }

    return (event: unknown) => {
        const result: unknown = childValue(event);
        slotValue(event);

        return result;
    };
}

/**
 * Gives one ref that writes to both, or the only one there is. It is kept while
 * both stay the same, or each render would take the element from them and give
 * it back.
 */
function useBothRefs(
    first: SlotPropsType["ref"],
    second: SlotPropsType["ref"],
): SlotPropsType["ref"] {
    return useMemo(() => {
        if (!first || !second) return first ?? second;

        return (node: HTMLElement | null) => {
            const undo = [first, second].map((ref) => writeRef(ref, node));

            return () => {
                for (const stop of undo) stop();
            };
        };
    }, [first, second]);
}
