/**
 * The one change pipeline. A Change is recorded only when the next value
 * is not identical to the current one. A callback can cancel it. Cancelling
 * leaves the state as it was and still records the Origin.
 */

import { rethrowLater } from "./errors.js";

/** Who asked for a Change. */
export type OriginType = "user" | "agent" | "editor";

/** One recorded change of a named state value, applied or cancelled. */
export type ChangeType = {
    /** Who asked for the Change. */
    readonly origin: OriginType;
    /** The state name that the Change is for. */
    readonly name: string;
    /** The value of the state before the Change. */
    readonly previous: unknown;
    /** The value that was asked for. */
    readonly value: unknown;
    /** True when a callback cancelled it, so the state did not take `value`. */
    readonly cancelled: boolean;
};

/** Sees a Change before it is applied, and returns `false` to cancel it. */
export type ChangeCallbackType = (change: ChangeType) => false | void;

/** A request to change one named state value. */
export type ChangeCommitType = {
    /** The state name to change. */
    readonly name: string;
    /** The value to set. */
    readonly value: unknown;
    /** Who asks for the change. */
    readonly origin: OriginType;
};

/** The state of a set of names, changed only through recorded Changes. */
export type ChangePipelineType = {
    /**
     * Gives the current value of a name, or `undefined` when the state has no
     * such name.
     */
    get(name: string): unknown;
    /**
     * Runs the callbacks and records the Change, applying it unless one
     * cancels. Gives `undefined`, and records nothing, when the value is the
     * current one.
     */
    commit(change: ChangeCommitType): ChangeType | undefined;
    /** Adds a callback, and gives the function that removes it. */
    subscribe(callback: ChangeCallbackType): () => void;
    /** Gives a copy of the kept records, oldest first. */
    records(): readonly ChangeType[];
};

/** How many records the log keeps when `logLimit` is not given. */
const defaultLogLimit = 1000;

/** Settings of `createChangePipeline`. */
export type ChangePipelineOptionsType = {
    /**
     * The most records `records()` keeps; the oldest are dropped first. Zero
     * keeps none and `Infinity` keeps all.
     *
     * @defaultValue `1000`
     */
    readonly logLimit?: number;
};

/**
 * Creates a pipeline whose state starts as a copy of `initial`.
 *
 * Each `subscribe` is its own subscription, even for a callback already
 * subscribed; its unsubscribe removes only that one and is safe to call
 * again. A callback that unsubscribes during a commit does not run for that
 * commit if it has not run yet, and does not stop the others. A callback
 * that throws is reported on a microtask, does not cancel the Change and
 * does not stop the commit.
 *
 * @throws {Error} When `logLimit` is not a number of zero or more.
 * @example
 * const pipeline = createChangePipeline({ open: true }, { logLimit: 10 });
 * pipeline.subscribe((change) =>
 *     change.origin === "agent" ? false : undefined,
 * );
 * pipeline.commit({ name: "open", value: false, origin: "user" });
 * pipeline.get("open"); // false
 * @see {@link press} Commits `pending` through a pipeline.
 * @see {@link dismiss} Commits `open` through a pipeline.
 */
export function createChangePipeline(
    initial: Record<string, unknown>,
    options: ChangePipelineOptionsType = {},
): ChangePipelineType {
    const logLimit = options.logLimit ?? defaultLogLimit;
    if (!(logLimit >= 0)) {
        throw new Error("logLimit must be 0 or more.");
    }

    const state = new Map(Object.entries(initial));
    const log: ChangeType[] = [];
    const callbacks = new Set<{ readonly run: ChangeCallbackType }>();

    return {
        /** Gives the current value of an own name of the state. */
        get(name: string): unknown {
            return state.get(name);
        },
        /** Asks the callbacks, then records and applies the request. */
        commit(request: ChangeCommitType): ChangeType | undefined {
            const { name, value, origin } = request;

            if (Object.is(state.get(name), value)) return undefined;

            const proposed: ChangeType = {
                origin,
                name,
                previous: state.get(name),
                value,
                cancelled: false,
            };
            let cancelled = false;

            for (const entry of [...callbacks]) {
                if (!callbacks.has(entry)) continue;
                try {
                    if (entry.run(proposed) === false) cancelled = true;
                } catch (error) {
                    rethrowLater(error);
                }
            }

            // A callback may have committed this name itself, so the
            // value this Change replaces is read again.
            const previous = state.get(name);
            if (Object.is(previous, value)) return undefined;

            const change: ChangeType = { ...proposed, previous, cancelled };
            log.push(change);
            if (log.length > logLimit) log.shift();
            if (!cancelled) state.set(name, value);

            return change;
        },
        /** Adds its own entry for the callback and returns its remover. */
        subscribe(callback: ChangeCallbackType): () => void {
            const entry = { run: callback };
            callbacks.add(entry);
            /** Removes this subscription; a second call changes nothing. */
            return () => {
                callbacks.delete(entry);
            };
        },
        /** Copies the log, so the caller cannot change it. */
        records(): readonly ChangeType[] {
            return [...log];
        },
    };
}
