/**
 * Binds Press to a Part for the life of the Part. The bindings are made
 * again only when what they read from the input changes, and `onPress`
 * is read through a ref, so a re-render does not make new bindings.
 * `stop()` ends a press that is still pending, so it runs once when the
 * component that calls this unmounts, on every binding that was made.
 */

import {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    type MouseEvent,
} from "react";
import { press } from "@linen-ui/core";
import type { PartBindingsType, PressInputType } from "@linen-ui/core";
import { reactEventOf } from "./part.js";

/** What `usePress` needs: the input of Press, with the click of React. */
export type UsePressInputType<Element extends HTMLElement = HTMLElement> = Omit<
    PressInputType,
    "onPress"
> & {
    /**
     * Runs on a press, with the click that made it. Calling `preventDefault` on
     * it stops what the browser does next, such as the submit of a form. While a
     * returned promise is unsettled, further presses are blocked.
     */
    readonly onPress: (event: MouseEvent<Element>) => void | Promise<void>;
};

/**
 * Binds Press to a Part for a React render.
 *
 * `onPress` is read when the press happens, so a new function on each
 * render keeps the bindings. They are made again only when `pipeline`,
 * `busyAnnouncement`, `disabled`, `focusableWhenDisabled`, `element` or
 * `origin` changes. When the component that calls it unmounts, `stop` is called
 * on every binding that was made, which ends a press still pending. On the
 * server the bindings have attributes only.
 *
 * @returns The attributes and listeners to draw on the Part.
 * @decision A press still pending also ends when React's `Activity` hides the
 * component, because React runs the same cleanup then as when it unmounts.
 *
 * @example
 * const [pipeline] = useState(() => createChangePipeline({ pending: false }));
 * const bindings = usePress({
 *     pipeline,
 *     onPress: save,
 *     busyAnnouncement: "Saving",
 *     element: "button",
 * });
 *
 * return (
 *     <Part element="button" bindings={bindings} className="rounded">
 *         Save
 *     </Part>
 * );
 *
 * @see {@link Part}
 */
export function usePress<Element extends HTMLElement = HTMLElement>(
    input: UsePressInputType<Element>,
): PartBindingsType {
    const { onPress, ...rest } = input;
    const latest = useRef(onPress);
    useLayoutEffect(() => {
        latest.current = onPress;
    });

    const bindings = useMemo(
        () =>
            // eslint-disable-next-line react-hooks/refs -- The ref is read when a press happens, not in the render.
            press({
                ...rest,
                onPress: (event) =>
                    latest.current(reactEventOf(event) as MouseEvent<Element>),
            }),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `rest` is a new object each render; its fields are listed.
        [
            rest.pipeline,
            rest.busyAnnouncement,
            rest.disabled,
            rest.focusableWhenDisabled,
            rest.element,
            rest.origin,
        ],
    );

    // A press may still be pending on bindings that were replaced.
    const made = useRef(new Set<PartBindingsType>());
    useLayoutEffect(() => {
        made.current.add(bindings);
    }, [bindings]);
    useEffect(() => {
        const all = made.current;

        return () => {
            for (const item of all) item.stop();
        };
    }, []);

    return bindings;
}
