/** An effect that an element has when it is named. */

/**
 * Makes the transitions of an element go a little too far and settle, by the curve
 * `--ease-spring` of the theme. What the element changes and how long it takes stay
 * the same. Returns how to stop.
 *
 * @example
 * const stop = bounce(field);
 */
export function bounce(element: HTMLElement): () => void {
    // Tailwind CSS leaves the variable out of the CSS of an app that has no
    // class with it.
    element.style.transitionTimingFunction = "var(--ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1))";

    return () => {
        element.style.transitionTimingFunction = "";
    };
}
