/** Effects that an element has when they are named. */

import { useCallback, type Ref, type RefCallback } from "react";
import { writeRef } from "./write-ref.js";

/** Starts an effect on an element, and returns how to stop it. */
export type EffectType = (element: HTMLElement) => () => void;

/** The effects that an element can have, by their names. */
export type EffectsByNameType<Name extends string> = Readonly<
    Record<Name, EffectType>
>;

/**
 * Runs the named effects on the element that gets the `ref` it returns.
 *
 * They start before the browser paints the element, and after the layout effects
 * of the Component, so a layer that one of those opens is open by then. With no
 * names the `ref` comes back as it is.
 *
 * @example
 * const buttonEffects = { ripple, shine };
 * const target = useEffects({ effects, byName: buttonEffects, ref });
 */
export function useEffects<
    Name extends string,
    Target extends HTMLElement,
>(input: {
    /** The names of the effects to run. */
    readonly effects: readonly Name[] | undefined;
    /** The effect of each name. It has to be the same object on every render. */
    readonly byName: EffectsByNameType<Name>;
    /** What receives the element as well. */
    readonly ref: Ref<Target> | undefined;
}): Ref<Target> | undefined {
    const { byName, ref } = input;
    // One text, so a new list with the same names starts nothing again.
    const names = input.effects?.join(" ") ?? "";

    // Kept while nothing changes, or each render would start the effects again.
    const target: RefCallback<Target> = useCallback(
        (element) => {
            const undoRef = ref ? writeRef(ref, element) : undefined;
            const stops: (() => void)[] = [];
            let isThere = true;
            queueMicrotask(() => {
                if (!isThere) return;

                for (const name of new Set(names.split(" "))) {
                    // It gives cleanup, so React never passes it `null`.
                    stops.push(byName[name as Name](element as Target));
                }
            });

            return () => {
                isThere = false;
                for (const stop of stops) stop();
                undoRef?.();
            };
        },
        [names, byName, ref],
    );

    return names === "" ? ref : target;
}
