/** An effect that an element has when it is named. */

/** How long after the one before it an item starts, in milliseconds. */
const step = 20;
/** The items after this many start together. */
const longest = 8;
/** An opening that has run for longer has been seen, in milliseconds. */
const oneFrame = 20;

/** The elements whose children are items as well. */
const groups = "[role=group], [role=none]";

/**
 * Lets the items of a menu or a list come in one after another, while the layer
 * they are in opens. Those in a `group` start with the first of it. It adds to the
 * transition the layer opens with, so it does nothing without one, as for a reader
 * who asks for reduced motion, or when that is under way. Returns how to stop.
 *
 * @example
 * const stop = stagger(menu);
 */
export function stagger(element: HTMLElement): () => void {
    const layer = element.closest("[popover]") ?? element;
    const opens = layer
        .getAnimations()
        .some(({ currentTime }) => Number(currentTime) < oneFrame);
    if (!opens) return () => undefined;

    const animations = [element, ...element.querySelectorAll(groups)]
        .filter((list) => list === element || list.parentElement === element)
        .flatMap((list) =>
            [...list.children].map((item, index) =>
                item.matches(`${groups}, [popover]`)
                    ? undefined
                    : item.animate(
                          // No end, so each comes to its own look, such as a disabled one.
                          [{ opacity: 0, translate: "0 -0.25rem", offset: 0 }],
                          {
                              duration: 150,
                              delay: Math.min(index, longest) * step,
                              easing: "cubic-bezier(0, 0, 0.2, 1)",
                              fill: "backwards",
                          },
                      ),
            ),
        );

    return () => {
        for (const animation of animations) animation?.cancel();
    };
}
