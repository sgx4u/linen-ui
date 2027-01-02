/**
 * Renders one Part with the attributes and listeners a Behavior
 * returned. `asChild` merges those onto the child through `Slot`,
 * instead of drawing the Part's own element. Nothing here touches
 * the DOM at import.
 */

import {
    createElement,
    type ReactElement,
    type ReactNode,
    type Ref,
    type SyntheticEvent,
} from "react";
import type { PartBindingsType } from "@linen-ui/core";
import { singleElement, Slot } from "./slot.js";

/** The props of `Part`. */
export type PartPropsType = {
    /** Tag name of the Part's own element, such as `button`. */
    readonly element: string;
    /**
     * What a Behavior returned for the Part. Of its attributes, `disabled`,
     * `tabindex`, `role` and `aria-disabled` are drawn. Of its listeners,
     * `click`, `keydown`, `keyup` and `blur` are.
     */
    readonly bindings: PartBindingsType;
    /** Class names of the Part. Those of a drawn child win over these. */
    readonly className: string;
    /** Content of the Part, or with `asChild` the element to draw. */
    readonly children?: ReactNode;
    /**
     * Draws the single child element in place of `element`. Text, a list or a
     * fragment stays inside `element`.
     *
     * @defaultValue `false`
     */
    readonly asChild?: boolean;
    /**
     * `type` attribute of the Part's own element, such as `button`. It is
     * never put on a drawn child.
     */
    readonly type?: string;
    /**
     * More props of the drawn element, such as `data-state` or `onFocus`. They
     * win over those from `bindings` and `ariaLabel`, and `type` wins over them.
     * One that is `undefined` changes nothing. A handler of an event a Behavior
     * listens to runs before that listener.
     */
    readonly attributes?: Readonly<Record<string, unknown>>;
    /** Receives the drawn element. A drawn child keeps its own ref too. */
    readonly ref?: Ref<HTMLElement> | undefined;
    /** `aria-label` of the drawn element. */
    readonly ariaLabel?: string | undefined;
};

/**
 * Draws one Part with the attributes and listeners of its bindings.
 *
 * With `asChild` and a single element as `children`, those are merged onto
 * the child through `Slot`: class names are merged, both handlers of an
 * event run and refs are composed. A fragment or plain text stays on the
 * Part's own element. A `ref`, an `ariaLabel` and the `attributes` go to
 * whichever element is drawn. `type` is for the Part's own element only.
 *
 * @returns The Part's element, or the merged child.
 *
 * @example
 * <Part element="button" bindings={bindings} className="rounded" type="button">
 *     Save
 * </Part>
 *
 * @see {@link usePress} Makes the bindings of a Part that is pressed.
 */
export function Part(input: PartPropsType): ReactElement {
    const { attributes, listeners } = input.bindings;
    const tabIndex = attributes["tabindex"];
    // One that is `undefined` is not drawn, and leaves that of a child alone.
    const props = {
        className: input.className,
        disabled: attributes["disabled"] === undefined ? undefined : true,
        tabIndex: tabIndex === undefined ? undefined : Number(tabIndex),
        role: attributes["role"],
        "aria-disabled": attributes["aria-disabled"],
        ref: input.ref,
        "aria-label": input.ariaLabel,
        ...Object.fromEntries(
            Object.entries(input.attributes ?? {}).filter(
                ([, value]) => value !== undefined,
            ),
        ),
        ...eventHandlers(listeners, input.attributes ?? {}),
    };
    const child = singleElement(input.children);
    if (input.asChild === true && child !== undefined) {
        return createElement(Slot, props, child);
    }

    return createElement(
        input.element,
        { ...props, ...(input.type === undefined ? {} : { type: input.type }) },
        input.children,
    );
}

/**
 * Tells whether the child `asChild` would draw is a link, so that Press can
 * keep the semantics of it: no `role="button"`, and Enter follows it.
 *
 * An `a` element counts, and so does a Component that is given an `href` or a
 * `to`, as a router's link is. Any other Component gives false, and so do
 * text, a list and a fragment.
 *
 * @example
 * const kind = isAnchorChild(<a href="/docs">Docs</a>) ? "link" : "button";
 *
 * @see {@link Part}
 */
export function isAnchorChild(children: ReactNode): boolean {
    const child = singleElement(children);

    if (child === undefined) return false;
    if (typeof child.type === "string") return child.type === "a";

    const { href, to } = child.props;

    return href !== undefined || to !== undefined;
}

/** The event of React that each view of a native event was made from. */
const reactEvents = new WeakMap<Event, SyntheticEvent<Element>>();

/**
 * The event of React behind the one a listener of a Part was given, so that a
 * handler of the app gets what React gives everywhere. Left out for an event
 * that did not come through a Part.
 *
 * @example
 * const click = reactEventOf(event) as MouseEvent<HTMLElement>;
 *
 * @see {@link Part}
 */
export function reactEventOf(
    event: Event,
): SyntheticEvent<Element> | undefined {
    return reactEvents.get(event);
}

/** The React prop of each event a Behavior listens to on a Part. */
const eventProps = {
    click: "onClick",
    keydown: "onKeyDown",
    keyup: "onKeyUp",
    blur: "onBlur",
} as const;

/**
 * The listeners of a Behavior as React props. Each one gets the native event,
 * with the Part's element as its `currentTarget`, after the handler that `own`
 * has for the event.
 */
function eventHandlers(
    listeners: PartBindingsType["listeners"],
    own: Readonly<Record<string, unknown>>,
): Record<string, (event: SyntheticEvent<Element>) => void> {
    const handlers: Record<string, (event: SyntheticEvent<Element>) => void> =
        {};
    for (const [type, name] of Object.entries(eventProps)) {
        const listener = listeners[type];
        if (!listener) continue;

        handlers[name] = (event) => {
            (own[name] as (typeof handlers)[string] | undefined)?.(event);
            // React's `onBlur` is `focusout`, which also comes from a field
            // inside the Part. Only the Part's own `blur` is passed on.
            if (type === "blur" && event.target !== event.currentTarget) return;
            listener(onElement(event));
            // A router's link reads this from React's event, which does not
            // follow the native one.
            if (event.nativeEvent.defaultPrevented) event.preventDefault();
        };
    }

    return handlers;
}

/**
 * React listens once at the root, so the native event's `currentTarget`
 * is the root container when a handler runs. The Behaviors read
 * `currentTarget` as the element they are bound to, so this returns a
 * view of the native event whose `currentTarget` is the element React
 * dispatched to. Everything else reads, and calls, through the real event.
 */
function onElement(event: SyntheticEvent<Element>): Event {
    const native = event.nativeEvent;
    const element = event.currentTarget;

    const view = new Proxy(native, {
        get(target, name) {
            if (name === "currentTarget") return element;
            const value: unknown = Reflect.get(target, name, target);

            return typeof value === "function"
                ? (value as (...args: unknown[]) => unknown).bind(target)
                : value;
        },
    });
    reactEvents.set(view, event);

    return view;
}
