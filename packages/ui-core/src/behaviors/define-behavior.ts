/**
 * Makes a Behavior: a function that gives the attributes and listeners of one
 * Part. Calling it does the work. Importing this module does not.
 */

/** Attributes and listeners a Behavior gives one Part. */
export type PartBindingsType = {
    /** The attributes to set on the Part, by name. */
    readonly attributes: Readonly<Record<string, string>>;
    /** The listeners to add, by event type. Empty on the server. */
    readonly listeners: Readonly<Record<string, (event: Event) => void>>;
    /**
     * Undoes what binding did outside the Part: a layer-stack entry,
     * inert marks, focus moves, document listeners the Behavior added
     * itself, and timers. Call it when the Part is unmounted. It is safe
     * to call twice, and it does nothing on the server.
     */
    stop(): void;
};

/** What the function given to `defineBehavior` returns. `stop` may be left out. */
export type ConnectedBindingsType = {
    /** The attributes for the Part. */
    readonly attributes: PartBindingsType["attributes"];
    /**
     * The listeners for the Part. `defineBehavior` drops them on the server.
     */
    readonly listeners: PartBindingsType["listeners"];
    /**
     * Undoes what connecting did outside the Part. Left out when there is
     * nothing to undo.
     */
    readonly stop?: () => void;
};

/** A function that binds one Part from the caller's input. */
export type BehaviorType<Input> = (input: Input) => PartBindingsType;

/** The `stop` of a binding that has nothing to undo. */
function doNothing(): void {
    return undefined;
}

/**
 * Makes a Behavior of `connect`, which binds one Part from the caller's input.
 *
 * The Behavior calls `connect` once per call, with the input and `server`, true
 * when there is no `document`. On the server the binding has attributes only:
 * listeners are empty because there is no document to attach them to, and
 * `stop` does nothing. When `connect` gives no `stop`, it is a no-op.
 *
 * @example
 * const marker = defineBehavior((input: { readonly on: boolean }) => ({
 *     attributes: { "data-on": String(input.on) },
 *     listeners: {},
 * }));
 * marker({ on: true }).attributes; // { "data-on": "true" }
 * @see {@link press} A Behavior made with it.
 */
export function defineBehavior<Input>(
    connect: (
        input: Input & { readonly server: boolean },
    ) => ConnectedBindingsType,
): BehaviorType<Input> {
    return (input) => {
        const server = typeof document === "undefined";
        const { attributes, listeners, stop } = connect({ ...input, server });

        return server
            ? { attributes, listeners: {}, stop: doNothing }
            : { attributes, listeners, stop: stop ?? doNothing };
    };
}
